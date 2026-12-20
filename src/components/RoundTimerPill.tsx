import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  UIManager,
  View,
} from 'react-native';

import { useAppSettings } from '@/hooks/useAppSettings';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';
import { formatDurationSummary, formatTimerMmSs } from '@/utils/timer';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function RoundTimerPill() {
  const { colors } = useTheme();
  const { showRoundTimer } = useAppSettings();
  const {
    elapsedSeconds,
    isTimerRunning,
    isTimerPaused,
    lastRoundSeconds,
    avgRoundSeconds,
    completedRoundBanner,
    currentBeads,
    toggleTimerPause,
  } = useJapaStorage();

  const isCompact = isTimerRunning && !isTimerPaused && !completedRoundBanner;
  const hasCompletionBanner = Boolean(completedRoundBanner);

  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [opacityAnim] = useState(() => new Animated.Value(1));
  const [pulseAnim] = useState(() => new Animated.Value(1));
  const prevStateKeyRef = useRef<string | null>(null);

  useEffect(() => {
    const stateKey = `${isCompact}-${hasCompletionBanner}`;
    if (prevStateKeyRef.current === null) {
      prevStateKeyRef.current = stateKey;
      return;
    }
    if (prevStateKeyRef.current === stateKey) return;
    prevStateKeyRef.current = stateKey;

    if (Platform.OS !== 'web') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }

    scaleAnim.setValue(0.95);
    opacityAnim.setValue(0.8);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [hasCompletionBanner, isCompact, opacityAnim, scaleAnim]);

  useEffect(() => {
    if (!isCompact || !showRoundTimer) {
      pulseAnim.setValue(1);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 900,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 900,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();

    return () => {
      loop.stop();
    };
  }, [isCompact, pulseAnim, showRoundTimer]);

  if (!showRoundTimer) {
    return null;
  }

  const hasCoolShadow = Boolean(colors.cardShadowColor);
  const canTogglePause = isTimerRunning || isTimerPaused || currentBeads > 0;
  const statusLabel = isTimerRunning
    ? 'Chanting'
    : isTimerPaused
      ? 'Paused'
      : 'Ready';

  const secondaryParts: string[] = [];
  if (lastRoundSeconds !== null) {
    secondaryParts.push(`Last: ${formatDurationSummary(lastRoundSeconds)}`);
  }
  if (avgRoundSeconds !== null && avgRoundSeconds !== lastRoundSeconds) {
    secondaryParts.push(`Avg: ${formatDurationSummary(avgRoundSeconds)}`);
  }
  const secondaryLabel = secondaryParts.join(' · ');

  const handleTogglePause = () => {
    if (!canTogglePause) return;
    triggerSelectionHaptic();
    toggleTimerPause();
  };

  let pillContent: React.ReactNode;

  if (completedRoundBanner) {
    const completeText = `Round Complete • ${formatDurationSummary(completedRoundBanner.durationSec)}`;
    const avgText =
      completedRoundBanner.avgSec !== null
        ? `Avg: ${formatDurationSummary(completedRoundBanner.avgSec)}`
        : null;

    pillContent = (
      <View
        style={[
          styles.pill,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.goldSoft,
          },
          hasCoolShadow && {
            shadowColor: colors.cardShadowColor,
            shadowOpacity: 0.14,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
            elevation: 2,
          },
        ]}
        accessibilityRole="text"
        accessibilityLabel={avgText ? `${completeText}, ${avgText}` : completeText}
      >
        <View style={styles.mainRow}>
          <Ionicons name="sparkles" size={14} color={colors.primary} />
          <Text style={[styles.completeText, { color: colors.primary }]}>
            {completeText}
          </Text>
          {avgText ? (
            <Text style={[styles.secondaryText, { color: colors.textSecondary }]}>
              {`· ${avgText}`}
            </Text>
          ) : null}
        </View>
      </View>
    );
  } else if (isCompact) {
    pillContent = (
      <Pressable
        onPress={handleTogglePause}
        hitSlop={8}
        style={({ pressed }) => [
          styles.compactPill,
          {
            backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
            borderColor: hasCoolShadow ? colors.cardBorder : colors.borderSubtle,
          },
          hasCoolShadow && {
            shadowColor: colors.cardShadowColor,
            shadowOpacity: 0.1,
            shadowRadius: 6,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          },
          pressed && { backgroundColor: colors.primarySoft },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`Chanting timer ${formatTimerMmSs(elapsedSeconds)}. Tap to pause.`}
      >
        <Animated.View
          style={[
            styles.activeDot,
            { backgroundColor: colors.primary, opacity: pulseAnim },
          ]}
        />
        <Ionicons name="hourglass-outline" size={12} color={colors.primary} />
        <Text style={[styles.compactDigits, { color: colors.textPrimary }]}>
          {formatTimerMmSs(elapsedSeconds)}
        </Text>
        <View
          style={[
            styles.compactPauseBadge,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.goldSoft,
            },
          ]}
        >
          <Ionicons name="pause" size={10} color={colors.primary} />
        </View>
      </Pressable>
    );
  } else {
    pillContent = (
      <View
        style={[
          styles.pill,
          {
            backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
            borderColor: hasCoolShadow ? colors.cardBorder : colors.borderSubtle,
          },
          hasCoolShadow && {
            shadowColor: colors.cardShadowColor,
            shadowOpacity: 0.12,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 3 },
            elevation: 2,
          },
        ]}
      >
        <View style={styles.mainRow}>
          <View style={styles.leftCluster}>
            <Ionicons
              name="hourglass-outline"
              size={14}
              color={isTimerRunning ? colors.primary : colors.textMuted}
            />
            <Text style={[styles.timerDigits, { color: colors.textPrimary }]}>
              {formatTimerMmSs(elapsedSeconds)}
            </Text>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isTimerRunning
                    ? colors.primarySoft
                    : colors.surfaceElevated,
                  borderColor: isTimerRunning
                    ? colors.goldSoft
                    : colors.borderHairline,
                },
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  {
                    color: isTimerRunning ? colors.primary : colors.textSecondary,
                  },
                ]}
              >
                {statusLabel}
              </Text>
            </View>
          </View>

          {secondaryLabel ? (
            <Text
              style={[styles.secondaryText, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {secondaryLabel}
            </Text>
          ) : null}

          {canTogglePause ? (
            <Pressable
              onPress={handleTogglePause}
              hitSlop={6}
              style={({ pressed }) => [
                styles.pauseBtn,
                {
                  backgroundColor: pressed
                    ? colors.primarySoft
                    : colors.surfaceElevated,
                  borderColor: colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                isTimerRunning ? 'Pause round timer' : 'Resume round timer'
              }
            >
              <Ionicons
                name={isTimerRunning ? 'pause' : 'play'}
                size={12}
                color={colors.primary}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.outerSlot} pointerEvents="box-none">
      <Animated.View
        pointerEvents="box-none"
        style={{
          opacity: opacityAnim,
          transform: [{ scale: scaleAnim }],
        }}
      >
        {pillContent}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerSlot: {
    minHeight: 38,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: SPACING.sm + 6,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  compactPill: {
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: RADII.full,
  },
  compactDigits: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    lineHeight: 15,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  compactPauseBadge: {
    width: 20,
    height: 20,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  leftCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timerDigits: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.3,
  },
  statusBadge: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
  },
  statusText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
  },
  secondaryText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  completeText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  pauseBtn: {
    width: 24,
    height: 24,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
