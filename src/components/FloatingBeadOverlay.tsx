import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  Platform,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BeadCounter } from '@/components/BeadCounter';
import { CelebrationBanner } from '@/components/CelebrationBanner';
import { FloatingPosition, useAppSettings } from '@/hooks/useAppSettings';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useTheme } from '@/theme/ThemeContext';
import { RADII } from '@/theme/tokens';
import {
  triggerBeadTapHaptic,
  triggerRoundCompleteHaptic,
} from '@/utils/haptics';
import { speakRoundCompletion } from '@/utils/speech';
import { formatTimerMmSs } from '@/utils/timer';

const FLOATING_CIRCLE_SIZE = 140;
const GRIP_HEADER_HEIGHT = 12;
const OVERLAY_WIDTH = FLOATING_CIRCLE_SIZE;
const OVERLAY_HEIGHT = FLOATING_CIRCLE_SIZE + GRIP_HEADER_HEIGHT;
const EDGE_MARGIN = 12;
const DRAG_THRESHOLD_PX = 6;
const DRAG_CLICK_GUARD_MS = 220;
const CELEBRATION_DURATION_MS = 3200;
let lastFloatingDragEndAt = 0;

interface OverlayBounds {
  width: number;
  height: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function computeBounds(
  windowWidth: number,
  windowHeight: number,
  topInset: number,
  bottomInset: number
): OverlayBounds {
  const safeWidth = windowWidth > 0 ? windowWidth : Dimensions.get('window').width || 360;
  const safeHeight = windowHeight > 0 ? windowHeight : Dimensions.get('window').height || 640;
  const minX = EDGE_MARGIN;
  const maxX = Math.max(EDGE_MARGIN, safeWidth - OVERLAY_WIDTH - EDGE_MARGIN);
  const minY = topInset + EDGE_MARGIN;
  const maxY = Math.max(
    minY,
    safeHeight - bottomInset - OVERLAY_HEIGHT - EDGE_MARGIN
  );
  return { width: safeWidth, height: safeHeight, minX, maxX, minY, maxY };
}

function clampPosition(
  pos: FloatingPosition,
  bounds: OverlayBounds
): FloatingPosition {
  return {
    x: Math.round(Math.min(bounds.maxX, Math.max(bounds.minX, pos.x))),
    y: Math.round(Math.min(bounds.maxY, Math.max(bounds.minY, pos.y))),
  };
}

function isOutOfBounds(pos: FloatingPosition, bounds: OverlayBounds): boolean {
  return (
    !Number.isFinite(pos.x) ||
    !Number.isFinite(pos.y) ||
    pos.x < bounds.minX ||
    pos.x > bounds.maxX ||
    pos.y < bounds.minY ||
    pos.y > bounds.maxY
  );
}

function getDefaultPosition(bounds: OverlayBounds): FloatingPosition {
  return clampPosition(
    {
      x: (bounds.width - OVERLAY_WIDTH) / 2,
      y: bounds.height * 0.52,
    },
    bounds
  );
}

function resolveSafePosition(
  storedPos: FloatingPosition | null,
  bounds: OverlayBounds
): FloatingPosition {
  if (!storedPos || isOutOfBounds(storedPos, bounds)) {
    return getDefaultPosition(bounds);
  }
  return clampPosition(storedPos, bounds);
}

interface FloatingDragController {
  panHandlers: ReturnType<typeof PanResponder.create>['panHandlers'];
  setBounds: (nextBounds: OverlayBounds) => void;
  setOnPersist: (handler: (pos: FloatingPosition) => void) => void;
  syncPosition: (target: FloatingPosition) => void;
}

function createFloatingDragController(
  pan: Animated.ValueXY,
  initialPos: FloatingPosition,
  initialBounds: OverlayBounds
): FloatingDragController {
  let currentPos = initialPos;
  let dragStart = initialPos;
  let isDragging = false;
  let didDragMove = false;
  let activeBounds = initialBounds;
  let onPersist: (pos: FloatingPosition) => void = () => {};

  const finishDrag = (dx: number, dy: number) => {
    const finalPos = clampPosition(
      { x: dragStart.x + dx, y: dragStart.y + dy },
      activeBounds
    );
    if (didDragMove || Math.abs(dx) > DRAG_THRESHOLD_PX || Math.abs(dy) > DRAG_THRESHOLD_PX) {
      lastFloatingDragEndAt = Date.now();
    }
    isDragging = false;
    didDragMove = false;
    currentPos = finalPos;
    pan.setValue(finalPos);
    onPersist(finalPos);
  };

  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onStartShouldSetPanResponderCapture: () => false,
    onMoveShouldSetPanResponder: (_, gestureState) =>
      Math.abs(gestureState.dx) > DRAG_THRESHOLD_PX ||
      Math.abs(gestureState.dy) > DRAG_THRESHOLD_PX,
    onMoveShouldSetPanResponderCapture: (_, gestureState) =>
      Math.abs(gestureState.dx) > DRAG_THRESHOLD_PX ||
      Math.abs(gestureState.dy) > DRAG_THRESHOLD_PX,
    onPanResponderGrant: () => {
      isDragging = true;
      didDragMove = false;
      dragStart = { ...currentPos };
    },
    onPanResponderMove: (_, gestureState) => {
      if (
        Math.abs(gestureState.dx) > DRAG_THRESHOLD_PX ||
        Math.abs(gestureState.dy) > DRAG_THRESHOLD_PX
      ) {
        didDragMove = true;
      }
      const next = clampPosition(
        { x: dragStart.x + gestureState.dx, y: dragStart.y + gestureState.dy },
        activeBounds
      );
      currentPos = next;
      pan.setValue(next);
    },
    onPanResponderRelease: (_, gestureState) => {
      finishDrag(gestureState.dx, gestureState.dy);
    },
    onPanResponderTerminate: (_, gestureState) => {
      finishDrag(gestureState.dx, gestureState.dy);
    },
  });

  return {
    panHandlers: responder.panHandlers,
    setBounds: (nextBounds) => {
      activeBounds = nextBounds;
    },
    setOnPersist: (handler) => {
      onPersist = handler;
    },
    syncPosition: (target) => {
      if (isDragging) return;
      currentPos = target;
      pan.setValue(target);
    },
  };
}

export function FloatingBeadOverlay() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const windowDims = useWindowDimensions();
  const {
    isLoaded: settingsLoaded,
    circleMode,
    floatingPos,
    showRoundTimer,
    setFloatingPos,
  } = useAppSettings();
  const {
    isLoaded: japaLoaded,
    currentBeads,
    elapsedSeconds,
    incrementBead,
  } = useJapaStorage();
  const { isVoiceMutedRef, completionVoice, completionVoiceRef } =
    useVoiceSettings();

  const bounds = useMemo(() => {
    const win =
      windowDims.width > 0 && windowDims.height > 0
        ? windowDims
        : Dimensions.get('window');
    return computeBounds(win.width, win.height, insets.top, insets.bottom);
  }, [insets.bottom, insets.top, windowDims]);

  const initialPos = useMemo(
    () => resolveSafePosition(floatingPos, bounds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const [pan] = useState(() => new Animated.ValueXY(initialPos));
  const [dragController] = useState(() =>
    createFloatingDragController(pan, initialPos, bounds)
  );

  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [celebrationRounds, setCelebrationRounds] = useState(0);
  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    dragController.setBounds(bounds);
  }, [bounds, dragController]);

  useEffect(() => {
    dragController.setOnPersist(setFloatingPos);
  }, [dragController, setFloatingPos]);

  useEffect(() => {
    if (!settingsLoaded || circleMode !== 'draggable') return;
    const target = resolveSafePosition(floatingPos, bounds);
    dragController.syncPosition(target);
  }, [bounds, circleMode, dragController, floatingPos, settingsLoaded]);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const showCelebration = useCallback((roundsCompleted: number) => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebrationRounds(roundsCompleted);
    setCelebrationVisible(true);
    celebrationTimerRef.current = setTimeout(() => {
      setCelebrationVisible(false);
      celebrationTimerRef.current = null;
    }, CELEBRATION_DURATION_MS);
  }, []);

  const dismissCelebration = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    setCelebrationVisible(false);
  }, []);

  const handlePressBead = useCallback(() => {
    if (Date.now() - lastFloatingDragEndAt < DRAG_CLICK_GUARD_MS) return;
    const result = incrementBead();
    if (result.roundCompleted) {
      triggerRoundCompleteHaptic();
      showCelebration(result.completedRoundsToday);
      if (!isVoiceMutedRef.current) {
        speakRoundCompletion(completionVoiceRef.current).catch(() => {});
      }
    } else {
      triggerBeadTapHaptic();
    }
  }, [
    completionVoiceRef,
    incrementBead,
    isVoiceMutedRef,
    showCelebration,
  ]);

  if (!settingsLoaded || !japaLoaded || circleMode !== 'draggable') {
    return null;
  }

  return (
    <View style={styles.overlayLayer} pointerEvents="box-none">
      {celebrationVisible ? (
        <View
          style={[styles.celebrationHost, { top: insets.top }]}
          pointerEvents="box-none"
        >
          <CelebrationBanner
            visible={celebrationVisible}
            completedRounds={celebrationRounds}
            completionVoice={completionVoice}
            onDismiss={dismissCelebration}
          />
        </View>
      ) : null}

      <Animated.View
        {...dragController.panHandlers}
        style={[
          styles.floatingContainer,
          Platform.OS === 'web'
            ? ({ touchAction: 'none', userSelect: 'none' } as unknown as ViewStyle)
            : null,
          {
            width: OVERLAY_WIDTH,
            height: OVERLAY_HEIGHT,
            transform: pan.getTranslateTransform(),
          },
        ]}
      >
        {/* Subtle drag-grip indicator pill along the outer rim */}
        <View
          style={[
            styles.gripBadge,
            {
              backgroundColor: colors.surfaceCard,
              borderColor: colors.cardBorder,
              shadowColor: colors.cardShadowColor ?? colors.textPrimary,
            },
          ]}
          accessibilityLabel="Drag chanting circle"
        >
          <View
            style={[
              styles.gripPill,
              { backgroundColor: colors.gold },
            ]}
          />
        </View>

        <View
          style={[
            styles.circleAura,
            {
              backgroundColor: colors.surfaceCard,
              borderColor: colors.cardBorder,
              shadowColor: colors.cardShadowColor ?? colors.textPrimary,
            },
          ]}
        >
          <BeadCounter
            currentBeads={currentBeads}
            onPressBead={handlePressBead}
            size={FLOATING_CIRCLE_SIZE}
            compact
            timerLabel={showRoundTimer ? formatTimerMmSs(elapsedSeconds) : null}
          />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlayLayer: {
    position: (Platform.OS === 'web' ? 'fixed' : 'absolute') as ViewStyle['position'],
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    elevation: 24,
  },
  celebrationHost: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 10000,
    elevation: 25,
  },
  floatingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
    zIndex: 9999,
    elevation: 24,
  },
  gripBadge: {
    width: 44,
    height: 14,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -4,
    zIndex: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 4,
  },
  gripPill: {
    width: 24,
    height: 3.5,
    borderRadius: RADII.full,
  },
  circleAura: {
    width: FLOATING_CIRCLE_SIZE,
    height: FLOATING_CIRCLE_SIZE,
    borderRadius: FLOATING_CIRCLE_SIZE / 2,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 8,
  },
});
