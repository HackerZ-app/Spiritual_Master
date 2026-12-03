import React, { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { FONTS } from '@/theme/tokens';

export type AvatarPresetId =
  | 'lotus'
  | 'peacock'
  | 'flute'
  | 'tulsi'
  | 'diya'
  | 'tilak'
  | 'conch'
  | 'sun';

export interface AvatarPresetMeta {
  id: AvatarPresetId;
  label: string;
  gradient: [string, string];
  ringColor: string;
}

export const AVATAR_PRESETS: AvatarPresetMeta[] = [
  {
    id: 'lotus',
    label: 'Lotus',
    gradient: ['#FCE7F3', '#F9C6DE'],
    ringColor: '#EC4899',
  },
  {
    id: 'peacock',
    label: 'Peacock',
    gradient: ['#E2F5F0', '#BAE6DC'],
    ringColor: '#0F766E',
  },
  {
    id: 'flute',
    label: 'Bansuri',
    gradient: ['#FEF3C7', '#FDE09A'],
    ringColor: '#B45309',
  },
  {
    id: 'tulsi',
    label: 'Tulsi',
    gradient: ['#E7F4EB', '#C4E3CD'],
    ringColor: '#2F6F4E',
  },
  {
    id: 'diya',
    label: 'Diya',
    gradient: ['#FDEBD3', '#F8CE9B'],
    ringColor: '#D97706',
  },
  {
    id: 'tilak',
    label: 'Tilak',
    gradient: ['#FFF5DF', '#F6DEB0'],
    ringColor: '#C59B43',
  },
  {
    id: 'conch',
    label: 'Conch',
    gradient: ['#EEF2FF', '#D4DFFA'],
    ringColor: '#4F6396',
  },
  {
    id: 'sun',
    label: 'Dawn Sun',
    gradient: ['#FDE8D7', '#F9C398'],
    ringColor: '#EA580C',
  },
];

const PRESET_MAP = new Map<string, AvatarPresetMeta>(
  AVATAR_PRESETS.map((preset) => [preset.id, preset])
);

export function isAvatarPresetId(seed?: string | null): seed is AvatarPresetId {
  return typeof seed === 'string' && PRESET_MAP.has(seed);
}

function getInitials(name?: string): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HK';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function renderSacredArtwork(presetId: AvatarPresetId) {
  switch (presetId) {
    case 'lotus':
      return (
        <G>
          {/* Outer back petals */}
          <Path
            d="M32 14 C23 22 21 35 32 45 C43 35 41 22 32 14 Z"
            fill="#DB2777"
          />
          <Path
            d="M21 20 C13 28 16 40 28 45 C26 35 26 27 21 20 Z"
            fill="#F472B6"
          />
          <Path
            d="M43 20 C51 28 48 40 36 45 C38 35 38 27 43 20 Z"
            fill="#F472B6"
          />
          {/* Side open petals */}
          <Path
            d="M13 30 C11 39 18 47 30 47 C23 41 19 35 13 30 Z"
            fill="#FBCFE8"
            stroke="#DB2777"
            strokeWidth={1.1}
          />
          <Path
            d="M51 30 C53 39 46 47 34 47 C41 41 45 35 51 30 Z"
            fill="#FBCFE8"
            stroke="#DB2777"
            strokeWidth={1.1}
          />
          {/* Center front petal */}
          <Path
            d="M32 17 C26 25 26 38 32 46 C38 38 38 25 32 17 Z"
            fill="#FDF2F8"
            stroke="#DB2777"
            strokeWidth={1.2}
          />
          {/* Golden calyx base */}
          <Path
            d="M22 47 Q32 52 42 47 Q32 44 22 47 Z"
            fill="#D97706"
          />
        </G>
      );

    case 'peacock':
      return (
        <G>
          {/* Feather shaft */}
          <Path
            d="M22 53 Q31 40 35 28"
            stroke="#0F766E"
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
          {/* Outer emerald plume */}
          <Ellipse cx={34} cy={27} rx={16} ry={19} transform="rotate(14 34 27)" fill="#10B981" />
          {/* Jade inner plume */}
          <Ellipse cx={34} cy={26} rx={12} ry={14.5} transform="rotate(14 34 26)" fill="#0D9488" />
          {/* Warm gold halo */}
          <Ellipse cx={34.5} cy={25} rx={8.5} ry={10.5} transform="rotate(14 34.5 25)" fill="#F59E0B" />
          {/* Royal sapphire eye */}
          <Ellipse cx={35} cy={24.5} rx={5.8} ry={7.2} transform="rotate(14 35 24.5)" fill="#1D4ED8" />
          {/* Deep indigo center */}
          <Path
            d="M35 20.5 C32 22.5 32 27 35 29 C38 27 38 22.5 35 20.5 Z"
            fill="#1E1B4B"
          />
          {/* Highlight */}
          <Circle cx={33.2} cy={23} r={1.3} fill="#E0F2FE" />
        </G>
      );

    case 'flute':
      return (
        <G>
          {/* Decorative bansuri bamboo body */}
          <G transform="rotate(-30 32 32)">
            <Rect x={9} y={28} width={46} height={8} rx={4} fill="#D97706" />
            <Rect x={9} y={28} width={46} height={3.5} rx={1.8} fill="#F59E0B" />
            {/* Silk bindings */}
            <Rect x={14} y={27.5} width={3} height={9} rx={1} fill="#92400E" />
            <Rect x={46} y={27.5} width={3} height={9} rx={1} fill="#92400E" />
            {/* Embouchure & finger holes */}
            <Circle cx={21} cy={32} r={1.5} fill="#451A03" />
            <Circle cx={28} cy={32} r={1.3} fill="#451A03" />
            <Circle cx={33} cy={32} r={1.3} fill="#451A03" />
            <Circle cx={38} cy={32} r={1.3} fill="#451A03" />
            <Circle cx={43} cy={32} r={1.3} fill="#451A03" />
          </G>
          {/* Small peacock feather crest accent */}
          <Ellipse cx={45} cy={17} rx={5.5} ry={7.5} transform="rotate(24 45 17)" fill="#0D9488" />
          <Circle cx={45.5} cy={16.5} r={2.6} fill="#1D4ED8" />
          <Circle cx={45.5} cy={16.5} r={1.2} fill="#F59E0B" />
        </G>
      );

    case 'tulsi':
      return (
        <G>
          {/* Stem */}
          <Path d="M32 52 L32 30" stroke="#2F6F4E" strokeWidth={2.2} strokeLinecap="round" />
          {/* Left leaf */}
          <Path
            d="M31 40 C22 39 15 33 15 26 C22 25 29 31 31 40 Z"
            fill="#4D7C5B"
          />
          {/* Right leaf */}
          <Path
            d="M33 40 C42 39 49 33 49 26 C42 25 35 31 33 40 Z"
            fill="#659B76"
          />
          {/* Center sacred crown leaf */}
          <Path
            d="M32 12 C24 20 24 32 32 38 C40 32 40 20 32 12 Z"
            fill="#3B7A57"
          />
          {/* Center leaf midrib */}
          <Line x1={32} y1={16} x2={32} y2={36} stroke="#A7D7B8" strokeWidth={1.3} strokeLinecap="round" />
          {/* Subtle leaf veins */}
          <Line x1={32} y1={24} x2={27.5} y2={21} stroke="#A7D7B8" strokeWidth={1} strokeLinecap="round" />
          <Line x1={32} y1={24} x2={36.5} y2={21} stroke="#A7D7B8" strokeWidth={1} strokeLinecap="round" />
        </G>
      );

    case 'diya':
      return (
        <G>
          {/* Soft flame halo */}
          <Circle cx={32} cy={22} r={11} fill="#FDE68A" opacity={0.65} />
          {/* Outer saffron flame */}
          <Path
            d="M32 11 C25 19 25 28 32 32 C39 28 39 19 32 11 Z"
            fill="#EA580C"
          />
          {/* Inner bright flame */}
          <Path
            d="M32 17 C28.5 22 28.5 27.5 32 30.5 C35.5 27.5 35.5 22 32 17 Z"
            fill="#FEF08A"
          />
          {/* Clay diya bowl */}
          <Path
            d="M15 35 Q32 40 49 35 C46 46 39 50 32 50 C25 50 18 46 15 35 Z"
            fill="#B45309"
          />
          <Path
            d="M18 35 Q32 39 46 35 Q32 32 18 35 Z"
            fill="#D97706"
          />
          {/* Bowl highlight */}
          <Path
            d="M23 44 Q32 47 41 44"
            stroke="#F59E0B"
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      );

    case 'tilak':
      return (
        <G>
          {/* Outer sacred arch border */}
          <Circle
            cx={32}
            cy={32}
            r={23}
            fill="none"
            stroke="#E5C585"
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />
          {/* Vaishnava Urdhva Pundra Tilak */}
          <Path
            d="M23 14 C23 26 24.5 34 32 38 C39.5 34 41 26 41 14 L36.5 14 C36.5 24 35.5 29.5 32 32.5 C28.5 29.5 27.5 24 27.5 14 Z"
            fill="#D97706"
          />
          {/* Lower sacred Tulsi leaf stem */}
          <Path
            d="M32 36.5 C26.5 41.5 26.5 48 32 52 C37.5 48 37.5 41.5 32 36.5 Z"
            fill="#C59B43"
            stroke="#9A7222"
            strokeWidth={1}
          />
          <Line x1={32} y1={39} x2={32} y2={49.5} stroke="#FFFBEB" strokeWidth={1.1} strokeLinecap="round" />
        </G>
      );

    case 'conch':
      return (
        <G>
          {/* Sacred Panchajanya Conch */}
          <Path
            d="M32 12 C23 18 18 26 20 36 C21.5 43 26 48 32 51 C38 48 42.5 43 44 36 C46 26 41 18 32 12 Z"
            fill="#FFFDF9"
            stroke="#4F6396"
            strokeWidth={1.8}
          />
          {/* Spiral opening & grooves */}
          <Path
            d="M27 25 Q34 23 38 29 Q40 36 33 41 Q27 42 26 36"
            stroke="#C59B43"
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M23 28 Q32 26 41 28"
            stroke="#94A3B8"
            strokeWidth={1.1}
            fill="none"
          />
          <Path
            d="M21.5 34 Q32 32 42.5 34"
            stroke="#94A3B8"
            strokeWidth={1.1}
            fill="none"
          />
          {/* Spire */}
          <Path d="M29.5 15 L32 11 L34.5 15" fill="#D97706" />
        </G>
      );

    case 'sun':
      return (
        <G>
          {/* Sun rays */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <Line
              key={deg}
              x1={32}
              y1={10}
              x2={32}
              y2={15.5}
              stroke="#EA580C"
              strokeWidth={2.2}
              strokeLinecap="round"
              transform={`rotate(${deg} 32 33)`}
            />
          ))}
          {/* Outer sun disc */}
          <Circle cx={32} cy={33} r={12.5} fill="#F59E0B" />
          {/* Inner radiant core */}
          <Circle cx={32} cy={33} r={8.5} fill="#FEF08A" />
          {/* Calm dawn horizon */}
          <Path
            d="M12 45 Q32 42 52 45"
            stroke="#B45309"
            strokeWidth={2}
            strokeLinecap="round"
            fill="none"
          />
        </G>
      );
  }
}

interface DevoteeAvatarProps {
  avatarSeed?: string | null;
  displayName?: string;
  size?: number;
}

export function DevoteeAvatar({
  avatarSeed,
  displayName,
  size = 40,
}: DevoteeAvatarProps) {
  const reactId = useId();
  const safeGradientId = `avatarBg_${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const preset = avatarSeed ? PRESET_MAP.get(avatarSeed) : undefined;

  if (!preset) {
    const fontSize = Math.max(12, Math.round(size * 0.36));
    return (
      <View
        style={[
          styles.fallbackCircle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
        accessibilityLabel={`${displayName ?? 'Devotee'} avatar`}
      >
        <Text style={[styles.fallbackText, { fontSize }]}>
          {getInitials(displayName)}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.svgWrapper,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: preset.ringColor,
        },
      ]}
      accessibilityLabel={`${preset.label} spiritual avatar`}
    >
      <Svg width={size - 2} height={size - 2} viewBox="0 0 64 64">
        <Defs>
          <LinearGradient id={safeGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={preset.gradient[0]} />
            <Stop offset="100%" stopColor={preset.gradient[1]} />
          </LinearGradient>
        </Defs>
        <Circle cx={32} cy={32} r={32} fill={`url(#${safeGradientId})`} />
        {renderSacredArtwork(preset.id)}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  svgWrapper: {
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  fallbackCircle: {
    backgroundColor: '#FDECD6',
    borderWidth: 1,
    borderColor: '#C59B43',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackText: {
    fontFamily: FONTS.sansBold,
    color: '#D97706',
  },
});
