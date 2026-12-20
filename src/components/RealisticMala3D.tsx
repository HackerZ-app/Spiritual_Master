import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  View,
  ViewStyle,
  useWindowDimensions,
} from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { BEADS_PER_ROUND } from '@/types/japa';

interface RealisticMala3DProps {
  currentBeads: number;
  totalBeads?: number;
  onPressBead: () => void;
  disabled?: boolean;
}

const STEP_PX = 52;
const PULL_THRESHOLD_PX = 48;
const TAP_SLOP_PX = 8;
const VISIBLE_SLOTS = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5];

function applyRubberBand(dy: number): number {
  if (dy >= 0) {
    const raw = dy / STEP_PX;
    if (raw <= 1) return raw;
    return 1 + Math.min(0.24, (raw - 1) * 0.35);
  }
  return Math.max(-0.22, dy / (STEP_PX * 2.6));
}

interface MalaDragController {
  panHandlers: ReturnType<typeof PanResponder.create>['panHandlers'];
  setDisabled: (next: boolean) => void;
  setOnAdvance: (handler: () => void) => void;
}

function createMalaDragController(
  slideAnim: Animated.Value
): MalaDragController {
  let isDisabled = false;
  let isSnapping = false;
  let onAdvance: () => void = () => {};

  const triggerAdvanceAnimation = (durationMs: number) => {
    if (isSnapping || isDisabled) return;
    isSnapping = true;
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: durationMs,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        onAdvance();
      }
      slideAnim.setValue(0);
      isSnapping = false;
    });
  };

  const snapBack = () => {
    Animated.spring(slideAnim, {
      toValue: 0,
      friction: 7,
      tension: 190,
      useNativeDriver: false,
    }).start();
  };

  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => !isDisabled && !isSnapping,
    onMoveShouldSetPanResponder: (_, gs) =>
      !isDisabled && !isSnapping && (Math.abs(gs.dy) > 3 || Math.abs(gs.dx) > 3),
    onPanResponderGrant: () => {
      if (isDisabled || isSnapping) return;
      slideAnim.stopAnimation();
    },
    onPanResponderMove: (_, gs) => {
      if (isDisabled || isSnapping) return;
      slideAnim.setValue(applyRubberBand(gs.dy));
    },
    onPanResponderRelease: (_, gs) => {
      if (isDisabled || isSnapping) return;
      if (gs.dy >= PULL_THRESHOLD_PX) {
        triggerAdvanceAnimation(105);
      } else if (
        Math.abs(gs.dx) <= TAP_SLOP_PX &&
        Math.abs(gs.dy) <= TAP_SLOP_PX
      ) {
        triggerAdvanceAnimation(155);
      } else {
        snapBack();
      }
    },
    onPanResponderTerminate: () => {
      if (!isSnapping) {
        snapBack();
      }
    },
  });

  return {
    panHandlers: responder.panHandlers,
    setDisabled: (next) => {
      isDisabled = next;
    },
    setOnAdvance: (handler) => {
      onAdvance = handler;
    },
  };
}

interface StrandPoint {
  k: number;
  pos: number;
  x: number;
  y: number;
  scale: number;
  opacity: number;
  beadId: number;
  isMeru: boolean;
}

function getStrandPoint(
  k: number,
  shift: number,
  baseX: number,
  centerY: number,
  stepY: number,
  currentBeads: number,
  totalBeads: number
): StrandPoint {
  const pos = k + shift;
  const absPos = Math.abs(pos);
  const scale = Math.max(0.45, 1 - 0.13 * absPos);
  const opacity = Math.max(0, 1 - Math.pow(absPos / 4.6, 2.2));
  const y = centerY + pos * stepY * (1 - 0.03 * absPos);
  const x = baseX + Math.cos(Math.min(1.4, absPos / 4.6) * (Math.PI / 2)) * 22;
  const beadId = (((currentBeads - k) % totalBeads) + totalBeads) % totalBeads;

  return {
    k,
    pos,
    x,
    y,
    scale,
    opacity,
    beadId,
    isMeru: beadId === 0,
  };
}

export function RealisticMala3D({
  currentBeads,
  totalBeads = BEADS_PER_ROUND,
  onPressBead,
  disabled = false,
}: RealisticMala3DProps) {
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const reactId = useId();
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, '');

  const [slideAnim] = useState(() => new Animated.Value(0));
  const [shiftProgress, setShiftProgress] = useState(0);
  const [dragController] = useState(() => createMalaDragController(slideAnim));

  useEffect(() => {
    dragController.setDisabled(disabled);
  }, [disabled, dragController]);

  useEffect(() => {
    dragController.setOnAdvance(onPressBead);
  }, [dragController, onPressBead]);

  useEffect(() => {
    let rafId: number | null = null;
    let latestValue = 0;

    const listenerId = slideAnim.addListener(({ value }) => {
      latestValue = value;
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          setShiftProgress(latestValue);
        });
      }
    });

    return () => {
      slideAnim.removeListener(listenerId);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [slideAnim]);

  const stageHeight = useMemo(
    () => Math.round(Math.max(230, Math.min(308, height * 0.36))),
    [height]
  );
  const strandWidth = 152;
  const stageWidth = useMemo(
    () => Math.round(Math.min(width - SPACING.md * 2, 344)),
    [width]
  );

  const centerY = stageHeight * 0.5;
  const baseX = 52;
  const stepY = Math.round(stageHeight * 0.175);
  const baseRadius = 23;

  const ids = useMemo(
    () => ({
      tulsi: `tulsi3d_${safeId}`,
      meru: `meru3d_${safeId}`,
      knot: `sakshi3d_${safeId}`,
      tassel: `tassel3d_${safeId}`,
      shadow: `shadow3d_${safeId}`,
      halo: `halo3d_${safeId}`,
    }),
    [safeId]
  );

  const points = useMemo(() => {
    return VISIBLE_SLOTS.map((k) =>
      getStrandPoint(
        k,
        shiftProgress,
        baseX,
        centerY,
        stepY,
        currentBeads,
        totalBeads
      )
    ).filter((pt) => Math.abs(pt.pos) <= 4.65);
  }, [baseX, centerY, currentBeads, shiftProgress, stepY, totalBeads]);

  const cordSegments = useMemo(() => {
    const segs: {
      key: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      mx: number;
      my: number;
      avgScale: number;
      opacity: number;
    }[] = [];

    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if (b.k - a.k !== 1) continue;
      const avgScale = (a.scale + b.scale) / 2;
      const opacity = Math.min(a.opacity, b.opacity);
      segs.push({
        key: `cord_${a.k}_${b.k}`,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
        avgScale,
        opacity,
      });
    }
    return segs;
  }, [points]);

  // Paint distant beads first so the center focus bead always overlaps naturally.
  const sortedBeads = useMemo(
    () => [...points].sort((a, b) => Math.abs(b.pos) - Math.abs(a.pos)),
    [points]
  );

  const focusX = baseX + 22;
  const progressRatio = Math.min(1, Math.max(0, currentBeads / totalBeads));
  const isNearMeru = currentBeads >= totalBeads - 2;

  return (
    <View style={[styles.container, { width: stageWidth, height: stageHeight }]}>
      {/* Interactive 3D Mala Strand */}
      <View
        {...dragController.panHandlers}
        style={[
          styles.strandTouchZone,
          { width: strandWidth, height: stageHeight },
          Platform.OS === 'web'
            ? ({
                touchAction: 'none',
                userSelect: 'none',
                cursor: 'grab',
              } as unknown as ViewStyle)
            : null,
        ]}
        accessibilityRole="button"
        accessibilityLabel="3D Tulsi Mala. Swipe a bead downward or tap to count one bead."
        accessibilityValue={{ min: 0, max: totalBeads, now: currentBeads }}
      >
        <Svg
          width={strandWidth}
          height={stageHeight}
          viewBox={`0 0 ${strandWidth} ${stageHeight}`}
          pointerEvents="none"
        >
          <Defs>
            <RadialGradient
              id={ids.tulsi}
              cx="34%"
              cy="28%"
              r="74%"
              fx="30%"
              fy="26%"
            >
              <Stop offset="0%" stopColor="#F5E2C0" />
              <Stop offset="34%" stopColor="#C88B4B" />
              <Stop offset="76%" stopColor="#8C5A2B" />
              <Stop offset="100%" stopColor="#4D2C12" />
            </RadialGradient>

            <RadialGradient
              id={ids.meru}
              cx="35%"
              cy="28%"
              r="74%"
              fx="31%"
              fy="25%"
            >
              <Stop offset="0%" stopColor="#FDE7B4" />
              <Stop offset="35%" stopColor="#D6873A" />
              <Stop offset="78%" stopColor="#8C4B1B" />
              <Stop offset="100%" stopColor="#4E250B" />
            </RadialGradient>

            <RadialGradient
              id={ids.knot}
              cx="36%"
              cy="32%"
              r="72%"
              fx="32%"
              fy="28%"
            >
              <Stop offset="0%" stopColor="#FAF3E6" />
              <Stop offset="58%" stopColor="#D8C2A0" />
              <Stop offset="100%" stopColor="#9A7D56" />
            </RadialGradient>

            <LinearGradient id={ids.tassel} x1="0%" y1="0%" x2="0%" y2="100%">
              <Stop offset="0%" stopColor="#D86A24" />
              <Stop offset="55%" stopColor="#B8531C" />
              <Stop offset="100%" stopColor="#7C2E0C" />
            </LinearGradient>

            <RadialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="rgba(44, 30, 20, 0.28)" />
              <Stop offset="100%" stopColor="rgba(44, 30, 20, 0)" />
            </RadialGradient>

            <RadialGradient id={ids.halo} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor="rgba(184, 83, 28, 0.2)" />
              <Stop offset="100%" stopColor="rgba(184, 83, 28, 0)" />
            </RadialGradient>
          </Defs>

          {/* Subtle warm aura marking the active bead focus zone */}
          <Circle cx={focusX} cy={centerY} r={42} fill={`url(#${ids.halo})`} />

          {/* Twisted cotton cord & Sakshi knots between beads */}
          {cordSegments.map((seg) => (
            <G key={seg.key} opacity={seg.opacity}>
              <Line
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke="#DFD0B5"
                strokeWidth={Math.max(1.8, 3.2 * seg.avgScale)}
                strokeLinecap="round"
              />
              <Line
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke="rgba(140, 90, 43, 0.34)"
                strokeWidth={Math.max(1, 1.4 * seg.avgScale)}
                strokeDasharray="3 4"
                strokeLinecap="round"
              />
              <Circle
                cx={seg.mx}
                cy={seg.my}
                r={Math.max(2.2, 4.1 * seg.avgScale)}
                fill={`url(#${ids.knot})`}
                stroke="rgba(110, 74, 38, 0.25)"
                strokeWidth={0.7}
              />
            </G>
          ))}

          {/* 3D Layered Wooden Beads */}
          {sortedBeads.map((bead) => {
            const radius = baseRadius * bead.scale * (bead.isMeru ? 1.18 : 1);
            const isFocus = Math.abs(bead.pos) < 0.38;
            const grainTilt = ((bead.beadId % 7) - 3) * 8;
            const r = radius;

            return (
              <G key={`bead_${bead.k}`} opacity={bead.opacity}>
                {/* Cast shadow on alabaster background */}
                <Ellipse
                  cx={bead.x + 5 * bead.scale}
                  cy={bead.y + 7 * bead.scale}
                  rx={r * 0.94}
                  ry={r * 0.74}
                  fill={`url(#${ids.shadow})`}
                />

                {/* Meru saffron tassel hanging below the Guru bead */}
                {bead.isMeru ? (
                  <G>
                    {/* Braided knot collar */}
                    <Path
                      d={`M ${bead.x - r * 0.32} ${bead.y + r * 0.82} Q ${bead.x} ${
                        bead.y + r * 1.18
                      } ${bead.x + r * 0.32} ${bead.y + r * 0.82} Z`}
                      fill="#B8531C"
                    />
                    {/* Tassel strands */}
                    <Path
                      d={`M ${bead.x - r * 0.22} ${bead.y + r * 1.02} Q ${
                        bead.x - r * 0.42
                      } ${bead.y + r * 1.85} ${bead.x - r * 0.28} ${
                        bead.y + r * 2.35
                      } L ${bead.x + r * 0.28} ${bead.y + r * 2.35} Q ${
                        bead.x + r * 0.42
                      } ${bead.y + r * 1.85} ${bead.x + r * 0.22} ${
                        bead.y + r * 1.02
                      } Z`}
                      fill={`url(#${ids.tassel})`}
                    />
                    <Line
                      x1={bead.x}
                      y1={bead.y + r * 1.05}
                      x2={bead.x}
                      y2={bead.y + r * 2.32}
                      stroke="rgba(254, 243, 199, 0.35)"
                      strokeWidth={1}
                    />
                    <Line
                      x1={bead.x - r * 0.14}
                      y1={bead.y + r * 1.1}
                      x2={bead.x - r * 0.18}
                      y2={bead.y + r * 2.28}
                      stroke="rgba(90, 28, 6, 0.32)"
                      strokeWidth={0.9}
                    />
                    <Line
                      x1={bead.x + r * 0.14}
                      y1={bead.y + r * 1.1}
                      x2={bead.x + r * 0.18}
                      y2={bead.y + r * 2.28}
                      stroke="rgba(90, 28, 6, 0.32)"
                      strokeWidth={0.9}
                    />
                  </G>
                ) : null}

                {/* Main spherical carved Tulsi bead */}
                <Circle
                  cx={bead.x}
                  cy={bead.y}
                  r={r}
                  fill={`url(#${bead.isMeru ? ids.meru : ids.tulsi})`}
                  stroke={
                    isFocus
                      ? 'rgba(246, 224, 181, 0.85)'
                      : 'rgba(77, 44, 18, 0.32)'
                  }
                  strokeWidth={isFocus ? 1.4 : 0.8}
                />

                {/* Meru crown cap */}
                {bead.isMeru ? (
                  <Path
                    d={`M ${bead.x - r * 0.38} ${bead.y - r * 0.82} Q ${bead.x} ${
                      bead.y - r * 1.24
                    } ${bead.x + r * 0.38} ${bead.y - r * 0.82} Z`}
                    fill="#B8531C"
                    stroke="#FDE68A"
                    strokeWidth={0.8}
                  />
                ) : null}

                {/* Subtle curved carved wood-grain arcs */}
                <G transform={`rotate(${grainTilt} ${bead.x} ${bead.y})`}>
                  <Path
                    d={`M ${bead.x - r * 0.66} ${bead.y - r * 0.18} Q ${bead.x} ${
                      bead.y - r * 0.44
                    } ${bead.x + r * 0.66} ${bead.y - r * 0.12}`}
                    stroke="rgba(77, 44, 18, 0.24)"
                    strokeWidth={Math.max(0.7, 1.15 * bead.scale)}
                    fill="none"
                    strokeLinecap="round"
                  />
                  <Path
                    d={`M ${bead.x - r * 0.72} ${bead.y + r * 0.2} Q ${bead.x} ${
                      bead.y + r * 0.48
                    } ${bead.x + r * 0.68} ${bead.y + r * 0.18}`}
                    stroke="rgba(77, 44, 18, 0.22)"
                    strokeWidth={Math.max(0.7, 1.1 * bead.scale)}
                    fill="none"
                    strokeLinecap="round"
                  />
                  <Path
                    d={`M ${bead.x - r * 0.44} ${bead.y + r * 0.02} Q ${bead.x} ${
                      bead.y + r * 0.18
                    } ${bead.x + r * 0.48} ${bead.y - r * 0.02}`}
                    stroke="rgba(255, 240, 212, 0.18)"
                    strokeWidth={Math.max(0.6, 0.9 * bead.scale)}
                    fill="none"
                    strokeLinecap="round"
                  />
                </G>

                {/* Specular highlight dot */}
                <Circle
                  cx={bead.x - r * 0.34}
                  cy={bead.y - r * 0.36}
                  r={Math.max(1.4, r * 0.15)}
                  fill="rgba(255, 250, 238, 0.62)"
                />
              </G>
            );
          })}
        </Svg>
      </View>

      {/* Refined Floating Progress Readout Beside the Strand */}
      <View style={styles.readoutCol} pointerEvents="none">
        <View
          style={[
            styles.readoutCard,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
              shadowColor: colors.cardShadowColor ?? colors.textPrimary,
            },
          ]}
        >
          <Text style={[styles.eyebrowText, { color: colors.gold }]}>
            {currentBeads === 0
              ? 'MERU BEAD'
              : isNearMeru
                ? 'MERU AHEAD'
                : 'TULSI MALA'}
          </Text>

          <Text style={[styles.beadCount, { color: colors.textPrimary }]}>
            {currentBeads}
          </Text>
          <Text style={[styles.beadTotal, { color: colors.textSecondary }]}>
            {`/ ${totalBeads}`}
          </Text>

          <View
            style={[styles.progressTrack, { backgroundColor: colors.ringTrack }]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${Math.round(progressRatio * 100)}%`,
                },
              ]}
            />
          </View>

          <View style={styles.cueRow}>
            <Ionicons
              name="arrow-down-outline"
              size={13}
              color={colors.primary}
            />
            <Text style={[styles.cueText, { color: colors.textSecondary }]}>
              Swipe bead down or tap
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  strandTouchZone: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  readoutCol: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  readoutCard: {
    width: '100%',
    maxWidth: 168,
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 4,
  },
  eyebrowText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  beadCount: {
    fontFamily: FONTS.sansBold,
    fontSize: 44,
    lineHeight: 48,
    fontVariant: ['tabular-nums'],
  },
  beadTotal: {
    fontFamily: FONTS.sansMedium,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    marginTop: 1,
  },
  progressTrack: {
    width: '100%',
    height: 5,
    borderRadius: RADII.full,
    overflow: 'hidden',
    marginTop: 12,
  },
  progressFill: {
    height: '100%',
    borderRadius: RADII.full,
  },
  cueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 10,
  },
  cueText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 12.5,
    textAlign: 'center',
    flexShrink: 1,
  },
});
