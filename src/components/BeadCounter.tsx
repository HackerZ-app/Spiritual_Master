import React, { useId, useMemo, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, SPACING } from '@/theme/tokens';
import { BEADS_PER_ROUND } from '@/types/japa';

interface BeadCounterProps {
  currentBeads: number;
  totalBeads?: number;
  onPressBead: () => void;
  disabled?: boolean;
}

const MALA_MARKER_COUNT = 27;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

export function BeadCounter({
  currentBeads,
  totalBeads = BEADS_PER_ROUND,
  onPressBead,
  disabled = false,
}: BeadCounterProps) {
  const { theme, colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const reactId = useId();
  const beadGradientId = `tulsiBead_${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // Scale cleanly across compact and larger phones while staying well-proportioned.
  const outerSize = useMemo(() => {
    const maxByWidth = width - SPACING.xl * 2;
    const maxByHeight = height * 0.34;
    return Math.round(Math.max(210, Math.min(276, maxByWidth, maxByHeight)));
  }, [height, width]);

  const strokeWidth = 10;
  const center = outerSize / 2;
  const ringRadius = center - strokeWidth / 2 - 10;
  const circumference = 2 * Math.PI * ringRadius;
  const progress = Math.min(1, Math.max(0, currentBeads / totalBeads));
  const strokeDashoffset = circumference * (1 - progress);
  const innerSize = outerSize - strokeWidth * 2 - 36;

  const hasBeadGradient = Boolean(theme.beadGradient);
  const beadGradientColors = theme.beadGradient;

  // Subtle decorative mala bead dots around the outer track
  const markerDots = useMemo(() => {
    const markerRadius = ringRadius + 10;
    return Array.from({ length: MALA_MARKER_COUNT }, (_, idx) => {
      const angle = (idx / MALA_MARKER_COUNT) * 2 * Math.PI - Math.PI / 2;
      return {
        key: idx,
        cx: center + markerRadius * Math.cos(angle),
        cy: center + markerRadius * Math.sin(angle),
        isQuarter: idx % 9 === 0,
      };
    });
  }, [center, ringRadius]);

  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [rippleScale] = useState(() => new Animated.Value(0.88));
  const [rippleOpacity] = useState(() => new Animated.Value(0));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      friction: 7,
      tension: 220,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 180,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  };

  const triggerRipple = () => {
    rippleScale.setValue(0.88);
    rippleOpacity.setValue(0.32);

    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.06,
        duration: 360,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 360,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  };

  const handlePress = () => {
    if (disabled) return;
    triggerRipple();
    onPressBead();
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.ringContainer, { width: outerSize, height: outerSize }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.rippleRing,
            {
              width: innerSize,
              height: innerSize,
              borderRadius: innerSize / 2,
              borderColor: colors.ringGlow ?? colors.primaryAccent,
              opacity: rippleOpacity,
              transform: [{ scale: rippleScale }],
            },
          ]}
        />

        <Svg width={outerSize} height={outerSize} style={styles.svg}>
          {markerDots.map((dot) => (
            <Circle
              key={dot.key}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.isQuarter ? 2.6 : 1.6}
              fill={
                dot.isQuarter
                  ? hasBeadGradient
                    ? colors.accentSecondary
                    : colors.gold
                  : hasBeadGradient
                    ? colors.ringGlow ?? colors.border
                    : colors.border
              }
            />
          ))}

          {/* Base track */}
          <Circle
            cx={center}
            cy={center}
            r={ringRadius}
            stroke={colors.ringTrack}
            strokeWidth={strokeWidth}
            fill="none"
          />

          {/* Outer silk/pearl luster glow for active progress arc */}
          {currentBeads > 0 && colors.ringGlow ? (
            <Circle
              cx={center}
              cy={center}
              r={ringRadius}
              stroke={colors.ringGlow}
              strokeWidth={strokeWidth + 6}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${center} ${center})`}
              opacity={0.7}
              fill="none"
            />
          ) : null}

          {/* Active bead progress arc */}
          {currentBeads > 0 ? (
            <Circle
              cx={center}
              cy={center}
              r={ringRadius}
              stroke={colors.ringProgress}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${center} ${center})`}
              fill="none"
            />
          ) : null}
        </Svg>

        <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
          <Pressable
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            disabled={disabled}
            style={({ pressed }) => [
              styles.beadButton,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
                backgroundColor: hasBeadGradient
                  ? beadGradientColors?.[1]
                  : pressed
                    ? colors.surfacePressed
                    : colors.surfaceElevated,
                borderColor: hasBeadGradient
                  ? colors.borderHairline
                  : colors.goldSoft,
                shadowColor: colors.cardShadowColor ?? colors.textPrimary,
                shadowOpacity: hasBeadGradient ? 0.24 : 0.08,
                shadowRadius: hasBeadGradient ? 16 : 18,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Japa bead counter. Tap to count one bead."
            accessibilityValue={{ min: 0, max: totalBeads, now: currentBeads }}
          >
            {beadGradientColors ? (
              <Svg
                width={innerSize}
                height={innerSize}
                viewBox="0 0 200 200"
                style={StyleSheet.absoluteFill}
              >
                <Defs>
                  <RadialGradient
                    id={beadGradientId}
                    cx="38%"
                    cy="32%"
                    r="72%"
                    fx="35%"
                    fy="28%"
                  >
                    <Stop offset="0%" stopColor={beadGradientColors[0]} />
                    <Stop offset="58%" stopColor={beadGradientColors[1]} />
                    <Stop offset="100%" stopColor={beadGradientColors[2]} />
                  </RadialGradient>
                </Defs>
                <Circle cx={100} cy={100} r={100} fill={`url(#${beadGradientId})`} />
              </Svg>
            ) : null}

            <View
              style={[
                styles.innerHalo,
                {
                  width: innerSize - 18,
                  height: innerSize - 18,
                  borderRadius: (innerSize - 18) / 2,
                  borderColor: hasBeadGradient
                    ? 'rgba(255, 255, 255, 0.45)'
                    : colors.borderSubtle,
                },
              ]}
            >
              <Text style={[styles.beadCount, { color: colors.textPrimary }]}>
                {currentBeads}
              </Text>
              <Text style={[styles.beadDenominator, { color: colors.textSecondary }]}>
                {`/ ${totalBeads}`}
              </Text>
              <Text
                style={[
                  styles.tapHint,
                  { color: hasBeadGradient ? colors.accentPrimary : colors.gold },
                ]}
              >
                Tap bead
              </Text>
            </View>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svg: {
    position: 'absolute',
  },
  rippleRing: {
    position: 'absolute',
    borderWidth: 2,
  },
  beadButton: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  innerHalo: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  beadCount: {
    fontFamily: FONTS.sansBold,
    fontSize: 58,
    lineHeight: 64,
    fontVariant: ['tabular-nums'],
  },
  beadDenominator: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  tapHint: {
    fontFamily: FONTS.serifMedium,
    fontSize: 15,
    marginTop: 8,
    letterSpacing: 0.4,
  },
});
