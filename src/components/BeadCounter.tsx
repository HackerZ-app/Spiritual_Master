import React, { useMemo, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { COLORS, FONTS, SPACING } from '@/theme/tokens';
import { BEADS_PER_ROUND } from '@/types/japa';

interface BeadCounterProps {
  currentBeads: number;
  totalBeads?: number;
  onPressBead: () => void;
  disabled?: boolean;
}

const MALA_MARKER_COUNT = 27;

export function BeadCounter({
  currentBeads,
  totalBeads = BEADS_PER_ROUND,
  onPressBead,
  disabled = false,
}: BeadCounterProps) {
  const { width, height } = useWindowDimensions();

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
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 6,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  const triggerRipple = () => {
    rippleScale.setValue(0.88);
    rippleOpacity.setValue(0.32);

    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.06,
        duration: 360,
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 360,
        useNativeDriver: true,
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
              r={dot.isQuarter ? 2.4 : 1.5}
              fill={dot.isQuarter ? COLORS.gold : COLORS.border}
            />
          ))}

          {/* Base track */}
          <Circle
            cx={center}
            cy={center}
            r={ringRadius}
            stroke={COLORS.borderSubtle}
            strokeWidth={strokeWidth}
            fill="none"
          />

          {/* Active bead progress arc */}
          {currentBeads > 0 ? (
            <Circle
              cx={center}
              cy={center}
              r={ringRadius}
              stroke={COLORS.primary}
              strokeWidth={strokeWidth}
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              rotation={-90}
              origin={`${center}, ${center}`}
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
              },
              pressed && styles.beadButtonPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Japa bead counter. Tap to count one bead."
            accessibilityValue={{ min: 0, max: totalBeads, now: currentBeads }}
          >
            <View
              style={[
                styles.innerHalo,
                {
                  width: innerSize - 18,
                  height: innerSize - 18,
                  borderRadius: (innerSize - 18) / 2,
                },
              ]}
            >
              <Text style={styles.beadCount}>{currentBeads}</Text>
              <Text style={styles.beadDenominator}>{`/ ${totalBeads}`}</Text>
              <Text style={styles.tapHint}>Tap bead</Text>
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
    borderColor: COLORS.primaryAccent,
  },
  beadButton: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    borderColor: COLORS.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 6,
  },
  beadButtonPressed: {
    backgroundColor: COLORS.surfacePressed,
  },
  innerHalo: {
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  beadCount: {
    fontFamily: FONTS.sansBold,
    fontSize: 58,
    lineHeight: 64,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  beadDenominator: {
    fontFamily: FONTS.sansMedium,
    fontSize: 16,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
    marginTop: 2,
  },
  tapHint: {
    fontFamily: FONTS.serifMedium,
    fontSize: 15,
    color: COLORS.gold,
    marginTop: 8,
    letterSpacing: 0.4,
  },
});
