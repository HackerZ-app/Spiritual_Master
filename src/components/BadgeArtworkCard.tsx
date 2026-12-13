import { Ionicons } from '@expo/vector-icons';
import React, { useId } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

import {
  BadgeArtVariant,
  BadgeDefinition,
  BadgePalette,
} from '@/constants/badges';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS } from '@/theme/tokens';

interface BadgeArtworkCardProps {
  badge: BadgeDefinition;
  unlocked: boolean;
  size?: 'grid' | 'large';
  showTitleBelow?: boolean;
  onPress?: () => void;
}

const LOCKED_STROKE = 'rgba(255, 255, 255, 0.16)';
const STARFIELD_POINTS = [
  { x: 26, y: 26, r: 1.2, o: 0.55 },
  { x: 52, y: 44, r: 0.9, o: 0.35 },
  { x: 138, y: 34, r: 1.3, o: 0.65 },
  { x: 156, y: 66, r: 0.9, o: 0.4 },
  { x: 32, y: 84, r: 1.0, o: 0.35 },
  { x: 148, y: 116, r: 1.1, o: 0.45 },
  { x: 64, y: 22, r: 0.8, o: 0.4 },
  { x: 118, y: 52, r: 0.9, o: 0.35 },
  { x: 24, y: 134, r: 0.8, o: 0.3 },
  { x: 162, y: 142, r: 1.0, o: 0.35 },
];

function renderDevotionalMotif(
  variant: BadgeArtVariant,
  unlocked: boolean,
  palette: BadgePalette
) {
  const stroke = unlocked ? palette.highlight : LOCKED_STROKE;
  const accentStroke = unlocked ? palette.accent : LOCKED_STROKE;
  const strokeWidth = unlocked ? 1.8 : 1.2;
  const softFill = unlocked ? palette.accent : 'none';
  const highlightFill = unlocked ? palette.highlight : 'none';
  const fillOpacitySoft = unlocked ? 0.24 : 0;
  const fillOpacityStrong = unlocked ? 0.42 : 0;

  switch (variant) {
    case 'lotus':
      return (
        <G>
          {/* Outer petals */}
          <Path
            d="M90 132 C62 124, 42 98, 48 76 C64 86, 76 104, 90 132 Z"
            stroke={accentStroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacitySoft}
          />
          <Path
            d="M90 132 C118 124, 138 98, 132 76 C116 86, 104 104, 90 132 Z"
            stroke={accentStroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacitySoft}
          />
          {/* Inner petals */}
          <Path
            d="M90 130 C70 112, 64 80, 74 62 C84 76, 88 100, 90 130 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacityStrong}
          />
          <Path
            d="M90 130 C110 112, 116 80, 106 62 C96 76, 92 100, 90 130 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacityStrong}
          />
          {/* Center sacred petal */}
          <Path
            d="M90 48 C104 72, 104 108, 90 132 C76 108, 76 72, 90 48 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={fillOpacityStrong}
          />
          {/* Calm water base */}
          <Path
            d="M44 142 Q90 150 136 142"
            stroke={accentStroke}
            strokeWidth={strokeWidth}
            fill="none"
            strokeLinecap="round"
          />
          <Path
            d="M58 150 Q90 156 122 150"
            stroke={stroke}
            strokeWidth={1.1}
            fill="none"
            strokeLinecap="round"
            opacity={unlocked ? 0.65 : 1}
          />
        </G>
      );

    case 'diya':
      return (
        <G>
          {/* Radiant flame */}
          <Path
            d="M90 46 C103 65, 105 84, 90 96 C75 84, 77 65, 90 46 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={unlocked ? 0.72 : 0}
          />
          <Path
            d="M90 62 C97 73, 97 85, 90 92 C83 85, 83 73, 90 62 Z"
            stroke={accentStroke}
            strokeWidth={1.2}
            fill={softFill}
            fillOpacity={unlocked ? 0.6 : 0}
          />
          {/* Diya lamp bowl */}
          <Path
            d="M48 106 Q90 116 132 106 Q126 134 90 136 Q54 134 48 106 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacityStrong}
          />
          {/* Lamp pedestal */}
          <Path
            d="M72 136 L108 136 L114 146 L66 146 Z"
            stroke={accentStroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacitySoft}
          />
          {/* Subtle light rays */}
          <Line x1="90" y1="30" x2="90" y2="38" stroke={stroke} strokeWidth={1.3} strokeLinecap="round" />
          <Line x1="62" y1="48" x2="68" y2="54" stroke={accentStroke} strokeWidth={1.3} strokeLinecap="round" />
          <Line x1="118" y1="48" x2="112" y2="54" stroke={accentStroke} strokeWidth={1.3} strokeLinecap="round" />
        </G>
      );

    case 'mala': {
      const beadCount = 16;
      const cx = 90;
      const cy = 92;
      const radius = 42;
      return (
        <G>
          <Circle
            cx={cx}
            cy={cy}
            r={radius}
            stroke={accentStroke}
            strokeWidth={1.1}
            fill="none"
            opacity={unlocked ? 0.55 : 1}
          />
          {Array.from({ length: beadCount }, (_, idx) => {
            const angle = (idx / beadCount) * 2 * Math.PI - Math.PI / 2;
            const bx = cx + radius * Math.cos(angle);
            const by = cy + radius * Math.sin(angle);
            const isSumeru = idx === 0;
            return (
              <Circle
                key={idx}
                cx={bx}
                cy={by}
                r={isSumeru ? 6.5 : 4.2}
                stroke={isSumeru ? stroke : accentStroke}
                strokeWidth={strokeWidth}
                fill={isSumeru ? highlightFill : softFill}
                fillOpacity={isSumeru ? (unlocked ? 0.85 : 0) : fillOpacityStrong}
              />
            );
          })}
          {/* Sumeru crown knot & tassel */}
          <Path
            d="M90 36 L84 44 L96 44 Z"
            stroke={stroke}
            strokeWidth={1.3}
            fill={highlightFill}
            fillOpacity={fillOpacityStrong}
          />
          <Line x1="90" y1="26" x2="90" y2="36" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" />
          <Circle cx="90" cy="92" r="14" stroke={stroke} strokeWidth={1.2} fill={softFill} fillOpacity={fillOpacitySoft} />
        </G>
      );
    }

    case 'dawn':
      return (
        <G>
          {/* Rising sun */}
          <Path
            d="M54 114 A36 36 0 0 1 126 114"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={unlocked ? 0.55 : 0}
          />
          {/* Sunbeams */}
          <Line x1="90" y1="54" x2="90" y2="68" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="60" y1="66" x2="69" y2="76" stroke={accentStroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="120" y1="66" x2="111" y2="76" stroke={accentStroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="42" y1="90" x2="54" y2="94" stroke={accentStroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          <Line x1="138" y1="90" x2="126" y2="94" stroke={accentStroke} strokeWidth={strokeWidth} strokeLinecap="round" />
          {/* Mountain horizon silhouette */}
          <Path
            d="M28 118 L64 96 L92 114 L118 98 L152 118"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacitySoft}
            strokeLinejoin="round"
          />
          <Line x1="26" y1="126" x2="154" y2="126" stroke={accentStroke} strokeWidth={1.3} strokeLinecap="round" />
          <Path d="M46 136 Q90 142 134 136" stroke={stroke} strokeWidth={1.1} fill="none" strokeLinecap="round" />
        </G>
      );

    case 'meditator':
      return (
        <G>
          {/* Concentric meditation aura */}
          <Circle
            cx="90"
            cy="92"
            r="48"
            stroke={accentStroke}
            strokeWidth={1.1}
            fill="none"
            opacity={unlocked ? 0.45 : 1}
          />
          <Circle
            cx="90"
            cy="92"
            r="34"
            stroke={stroke}
            strokeWidth={1.1}
            fill={softFill}
            fillOpacity={unlocked ? 0.14 : 0}
          />
          {/* Head */}
          <Circle
            cx="90"
            cy="64"
            r="11"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={fillOpacityStrong}
          />
          {/* Shoulders & lotus seated posture */}
          <Path
            d="M64 114 C64 94, 74 82, 90 82 C106 82, 116 94, 116 114"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacitySoft}
            strokeLinecap="round"
          />
          <Path
            d="M52 126 Q90 112 128 126 Q116 138 90 136 Q64 138 52 126 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={fillOpacitySoft}
            strokeLinejoin="round"
          />
        </G>
      );

    case 'moon':
      return (
        <G>
          {/* Crescent moon */}
          <Path
            d="M104 52 C80 54, 62 74, 64 98 C66 120, 84 136, 108 134 C90 128, 82 110, 84 92 C86 74, 94 60, 104 52 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={unlocked ? 0.7 : 0}
            strokeLinejoin="round"
          />
          {/* Twinkling companion stars */}
          <Path
            d="M122 66 L124 72 L130 74 L124 76 L122 82 L120 76 L114 74 L120 72 Z"
            stroke={accentStroke}
            strokeWidth={1.1}
            fill={highlightFill}
            fillOpacity={unlocked ? 0.8 : 0}
          />
          <Circle cx="116" cy="102" r="2.2" stroke={stroke} strokeWidth={1.2} fill={highlightFill} fillOpacity={unlocked ? 0.8 : 0} />
          {/* Serene night cloud curve */}
          <Path
            d="M44 138 Q68 128 90 136 Q114 142 138 134"
            stroke={accentStroke}
            strokeWidth={1.3}
            fill="none"
            strokeLinecap="round"
          />
        </G>
      );

    case 'mandala':
      return (
        <G>
          <Circle cx="90" cy="94" r="46" stroke={accentStroke} strokeWidth={strokeWidth} fill="none" />
          <Circle cx="90" cy="94" r="32" stroke={stroke} strokeWidth={1.2} fill={softFill} fillOpacity={fillOpacitySoft} />
          {/* 8-point sacred star geometry */}
          <Path
            d="M90 48 L104 80 L136 94 L104 108 L90 140 L76 108 L44 94 L76 80 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={softFill}
            fillOpacity={fillOpacitySoft}
            strokeLinejoin="round"
          />
          <Path
            d="M58 62 L90 76 L122 62 L108 94 L122 126 L90 112 L58 126 L72 94 Z"
            stroke={accentStroke}
            strokeWidth={1.2}
            fill="none"
            strokeLinejoin="round"
          />
          <Circle cx="90" cy="94" r="9" stroke={stroke} strokeWidth={strokeWidth} fill={highlightFill} fillOpacity={unlocked ? 0.78 : 0} />
        </G>
      );

    case 'ripple':
      return (
        <G>
          <Ellipse cx="90" cy="102" rx="54" ry="28" stroke={accentStroke} strokeWidth={1.2} fill="none" opacity={unlocked ? 0.5 : 1} />
          <Ellipse cx="90" cy="102" rx="40" ry="20" stroke={accentStroke} strokeWidth={1.4} fill={softFill} fillOpacity={unlocked ? 0.14 : 0} />
          <Ellipse cx="90" cy="102" rx="25" ry="12" stroke={stroke} strokeWidth={strokeWidth} fill={softFill} fillOpacity={fillOpacitySoft} />
          {/* Rising sacred drop / bindu */}
          <Path
            d="M90 54 C99 68, 99 80, 90 88 C81 80, 81 68, 90 54 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={unlocked ? 0.76 : 0}
          />
          <Circle cx="90" cy="102" r="4.5" stroke={stroke} strokeWidth={1.3} fill={highlightFill} fillOpacity={unlocked ? 0.9 : 0} />
        </G>
      );

    case 'nebula':
      return (
        <G>
          {/* Orbiting celestial rings */}
          <Ellipse
            cx="90"
            cy="92"
            rx="50"
            ry="20"
            transform="rotate(-24 90 92)"
            stroke={accentStroke}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Ellipse
            cx="90"
            cy="92"
            rx="50"
            ry="20"
            transform="rotate(24 90 92)"
            stroke={stroke}
            strokeWidth={1.2}
            fill={softFill}
            fillOpacity={unlocked ? 0.12 : 0}
          />
          {/* Radiant 4-point celestial star */}
          <Path
            d="M90 56 L96 84 L124 92 L96 100 L90 128 L84 100 L56 92 L84 84 Z"
            stroke={stroke}
            strokeWidth={strokeWidth}
            fill={highlightFill}
            fillOpacity={unlocked ? 0.72 : 0}
            strokeLinejoin="round"
          />
          <Circle cx="48" cy="64" r="2.5" stroke={accentStroke} strokeWidth={1.2} fill={highlightFill} fillOpacity={unlocked ? 0.8 : 0} />
          <Circle cx="136" cy="118" r="2.5" stroke={accentStroke} strokeWidth={1.2} fill={highlightFill} fillOpacity={unlocked ? 0.8 : 0} />
        </G>
      );
  }
}

export function BadgeArtworkCard({
  badge,
  unlocked,
  size = 'grid',
  showTitleBelow = true,
  onPress,
}: BadgeArtworkCardProps) {
  const { colors } = useTheme();
  const reactId = useId();
  const safeId = reactId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bgGradId = `badgeBg_${safeId}`;
  const auraGradId = `badgeAura_${safeId}`;
  const scrimGradId = `badgeScrim_${safeId}`;

  const isLarge = size === 'large';

  const cardBody = (
    <View
      style={[
        styles.cardFrame,
        {
          borderColor: unlocked
            ? 'rgba(255, 255, 255, 0.18)'
            : 'rgba(255, 255, 255, 0.08)',
          backgroundColor: '#191C24',
        },
        unlocked && {
          shadowColor: badge.palette.auraEdge,
          shadowOpacity: 0.28,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 5,
        },
      ]}
    >
      <Svg
        viewBox="0 0 180 250"
        width="100%"
        height="100%"
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      >
        {unlocked ? (
          <>
            <Defs>
              <LinearGradient id={bgGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={badge.palette.skyTop} />
                <Stop offset="100%" stopColor={badge.palette.skyBottom} />
              </LinearGradient>
              <RadialGradient
                id={auraGradId}
                cx="50%"
                cy="38%"
                r="55%"
                fx="50%"
                fy="36%"
              >
                <Stop offset="0%" stopColor={badge.palette.auraCenter} stopOpacity="0.62" />
                <Stop offset="45%" stopColor={badge.palette.auraEdge} stopOpacity="0.28" />
                <Stop offset="100%" stopColor={badge.palette.skyBottom} stopOpacity="0" />
              </RadialGradient>
              <LinearGradient id={scrimGradId} x1="0%" y1="45%" x2="0%" y2="100%">
                <Stop offset="0%" stopColor="#090B10" stopOpacity="0" />
                <Stop offset="100%" stopColor="#090B10" stopOpacity="0.84" />
              </LinearGradient>
            </Defs>

            <Rect x={0} y={0} width={180} height={250} fill={`url(#${bgGradId})`} />
            <Circle cx={90} cy={95} r={98} fill={`url(#${auraGradId})`} />

            {STARFIELD_POINTS.map((star, idx) => (
              <Circle
                key={idx}
                cx={star.x}
                cy={star.y}
                r={star.r}
                fill={badge.palette.highlight}
                opacity={star.o}
              />
            ))}

            {renderDevotionalMotif(badge.artVariant, true, badge.palette)}

            <Rect x={0} y={115} width={180} height={135} fill={`url(#${scrimGradId})`} />
          </>
        ) : (
          renderDevotionalMotif(badge.artVariant, false, badge.palette)
        )}
      </Svg>

      {/* Top-right corner emblem: Padlock when locked, tiny Lotus mark when unlocked */}
      <View style={[styles.topRightCorner, isLarge && styles.topRightCornerLarge]}>
        {unlocked ? (
          <View style={styles.lotusBadgeMark}>
            <Svg width={isLarge ? 18 : 14} height={isLarge ? 18 : 14} viewBox="0 0 24 24">
              <Path
                d="M12 4 C14.5 8.5, 14.5 14, 12 18 C9.5 14, 9.5 8.5, 12 4 Z"
                fill="rgba(255,255,255,0.72)"
              />
              <Path
                d="M12 18 C7.5 16.5, 5 12.5, 6 9 C8.5 11, 10.5 14, 12 18 Z"
                fill="rgba(255,255,255,0.45)"
              />
              <Path
                d="M12 18 C16.5 16.5, 19 12.5, 18 9 C15.5 11, 13.5 14, 12 18 Z"
                fill="rgba(255,255,255,0.45)"
              />
            </Svg>
          </View>
        ) : (
          <Ionicons
            name="lock-closed"
            size={isLarge ? 15 : 12}
            color="rgba(255, 255, 255, 0.32)"
          />
        )}
      </View>

      {/* Bottom-left hero stat */}
      <View style={[styles.bottomLeftStat, isLarge && styles.bottomLeftStatLarge]}>
        <Text
          style={[
            styles.heroValue,
            isLarge ? styles.heroValueLarge : styles.heroValueGrid,
            unlocked ? styles.heroValueUnlocked : styles.heroValueLocked,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.78}
        >
          {badge.heroValue}
        </Text>
        <Text
          style={[
            styles.heroUnit,
            isLarge ? styles.heroUnitLarge : styles.heroUnitGrid,
            unlocked ? styles.heroUnitUnlocked : styles.heroUnitLocked,
          ]}
          numberOfLines={1}
        >
          {badge.heroUnit}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      {onPress ? (
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`${badge.title} badge, ${
            unlocked ? 'unlocked' : 'locked'
          }`}
        >
          {cardBody}
        </Pressable>
      ) : (
        cardBody
      )}

      {showTitleBelow ? (
        <Text
          style={[
            styles.cardTitleBelow,
            { color: unlocked ? colors.textPrimary : colors.textSecondary },
          ]}
          numberOfLines={2}
        >
          {badge.title}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  cardFrame: {
    width: '100%',
    aspectRatio: 0.72,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  topRightCorner: {
    position: 'absolute',
    top: 9,
    right: 9,
  },
  topRightCornerLarge: {
    top: 13,
    right: 13,
  },
  lotusBadgeMark: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomLeftStat: {
    position: 'absolute',
    left: 10,
    right: 8,
    bottom: 10,
  },
  bottomLeftStatLarge: {
    left: 15,
    right: 12,
    bottom: 14,
  },
  heroValue: {
    fontFamily: FONTS.sansBold,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  heroValueGrid: {
    fontSize: 26,
    lineHeight: 29,
  },
  heroValueLarge: {
    fontSize: 34,
    lineHeight: 38,
  },
  heroValueUnlocked: {
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  heroValueLocked: {
    color: 'rgba(255, 255, 255, 0.28)',
  },
  heroUnit: {
    fontFamily: FONTS.sansMedium,
    marginTop: 1,
  },
  heroUnitGrid: {
    fontSize: 10.5,
    lineHeight: 13,
  },
  heroUnitLarge: {
    fontSize: 13,
    lineHeight: 16,
  },
  heroUnitUnlocked: {
    color: 'rgba(255, 255, 255, 0.88)',
  },
  heroUnitLocked: {
    color: 'rgba(255, 255, 255, 0.22)',
  },
  cardTitleBelow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 2,
  },
});

