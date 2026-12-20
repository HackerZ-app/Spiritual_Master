export type ThemeId =
  | 'sandalwood'
  | 'vrindavan'
  | 'ekadashi'
  | 'tulsi-sky'
  | 'tulsi_mala_3d';

export interface ThemePalette {
  background: string;
  bgPrimary: string;
  bgSecondary: string;
  bgGradient?: [string, string];
  surface: string;
  surfaceElevated: string;
  surfacePressed: string;
  surfaceCard: string;
  surfaceRecessed: string;
  primary: string;
  primaryAccent: string;
  primarySoft: string;
  accentPrimary: string;
  accentSecondary: string;
  gold: string;
  goldSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  border: string;
  borderSubtle: string;
  borderHairline: string;
  cardBorder: string;
  cardShadowColor?: string;
  beadGradient?: [string, string, string];
  ringTrack: string;
  ringProgress: string;
  ringGlow?: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
  overlay: string;
  heatmap: {
    0: string;
    1: string;
    2: string;
    3: string;
    4: string;
  };
}

export interface AppTheme {
  id: ThemeId;
  name: string;
  subtitle: string;
  isDark: boolean;
  bgGradient?: [string, string];
  beadGradient?: [string, string, string];
  previewSwatches: [string, string, string, string];
  colors: ThemePalette;
}

export const THEMES: Record<ThemeId, AppTheme> = {
  sandalwood: {
    id: 'sandalwood',
    name: 'Sandalwood & Saffron',
    subtitle: 'Warm cream, sacred saffron & sandalwood',
    isDark: false,
    previewSwatches: ['#FAF6F0', '#FFFDF9', '#D97706', '#3D2C2E'],
    colors: {
      background: '#FAF6F0',
      bgPrimary: '#FAF6F0',
      bgSecondary: '#F3ECE0',
      surface: '#F3ECE0',
      surfaceElevated: '#FFFDF9',
      surfacePressed: '#F6EFE3',
      surfaceCard: '#FFFDF9',
      surfaceRecessed: '#F3ECE0',
      primary: '#D97706',
      primaryAccent: '#E07A5F',
      primarySoft: '#FDECD6',
      accentPrimary: '#D97706',
      accentSecondary: '#C59B43',
      gold: '#C59B43',
      goldSoft: '#EFE3C6',
      textPrimary: '#3D2C2E',
      textSecondary: '#745E5A',
      textMuted: '#9B8780',
      textOnAccent: '#FFFFFF',
      border: '#E6DAC7',
      borderSubtle: '#EFE6D8',
      borderHairline: '#EFE6D8',
      cardBorder: '#E6DAC7',
      ringTrack: '#EFE6D8',
      ringProgress: '#D97706',
      success: '#4D7C5B',
      successSoft: '#E7F0EA',
      danger: '#B64B3A',
      dangerSoft: '#FBEAE7',
      overlay: 'rgba(61, 44, 46, 0.42)',
      heatmap: {
        0: '#F3ECE0',
        1: '#FBE0BA',
        2: '#F2B463',
        3: '#D97706',
        4: '#4D7C5B',
      },
    },
  },
  vrindavan: {
    id: 'vrindavan',
    name: 'Vrindavan Dawn',
    subtitle: 'Soft lotus blush, rose & deep plum',
    isDark: false,
    previewSwatches: ['#FDF8F6', '#FFFBFC', '#BE185D', '#3B1D2A'],
    colors: {
      background: '#FDF8F6',
      bgPrimary: '#FDF8F6',
      bgSecondary: '#F7ECEE',
      surface: '#F7ECEE',
      surfaceElevated: '#FFFBFC',
      surfacePressed: '#F3E3E7',
      surfaceCard: '#FFFBFC',
      surfaceRecessed: '#F7ECEE',
      primary: '#BE185D',
      primaryAccent: '#DB2777',
      primarySoft: '#FCE7F3',
      accentPrimary: '#BE185D',
      accentSecondary: '#B7794B',
      gold: '#B7794B',
      goldSoft: '#F3DFD7',
      textPrimary: '#3B1D2A',
      textSecondary: '#6F4959',
      textMuted: '#9B7A88',
      textOnAccent: '#FFFFFF',
      border: '#EAD4DC',
      borderSubtle: '#F2E3E8',
      borderHairline: '#F2E3E8',
      cardBorder: '#EAD4DC',
      ringTrack: '#F2E3E8',
      ringProgress: '#BE185D',
      success: '#3F7A5A',
      successSoft: '#E6F2EB',
      danger: '#B93848',
      dangerSoft: '#FDE8EB',
      overlay: 'rgba(59, 29, 42, 0.44)',
      heatmap: {
        0: '#F7ECEE',
        1: '#FBCFE8',
        2: '#F472B6',
        3: '#BE185D',
        4: '#3F7A5A',
      },
    },
  },
  ekadashi: {
    id: 'ekadashi',
    name: 'Ekadashi Night',
    subtitle: 'Deep charcoal-indigo, marigold & ivory',
    isDark: true,
    previewSwatches: ['#141218', '#26222E', '#F59E0B', '#F5EFE6'],
    colors: {
      background: '#141218',
      bgPrimary: '#141218',
      bgSecondary: '#1E1B24',
      surface: '#1E1B24',
      surfaceElevated: '#26222E',
      surfacePressed: '#2F2A38',
      surfaceCard: '#26222E',
      surfaceRecessed: '#1E1B24',
      primary: '#F59E0B',
      primaryAccent: '#FBBF24',
      primarySoft: 'rgba(245, 158, 11, 0.16)',
      accentPrimary: '#F59E0B',
      accentSecondary: '#D4A853',
      gold: '#D4A853',
      goldSoft: 'rgba(212, 168, 83, 0.22)',
      textPrimary: '#F5EFE6',
      textSecondary: '#C4B9AD',
      textMuted: '#8E847C',
      textOnAccent: '#141218',
      border: '#353040',
      borderSubtle: '#2A2634',
      borderHairline: '#2A2634',
      cardBorder: '#353040',
      ringTrack: '#2A2634',
      ringProgress: '#F59E0B',
      success: '#5FA878',
      successSoft: 'rgba(95, 168, 120, 0.18)',
      danger: '#E06C65',
      dangerSoft: 'rgba(224, 108, 101, 0.18)',
      overlay: 'rgba(8, 7, 12, 0.68)',
      heatmap: {
        0: '#1E1B24',
        1: '#5C3D12',
        2: '#A36814',
        3: '#F59E0B',
        4: '#5FA878',
      },
    },
  },
  'tulsi-sky': {
    id: 'tulsi-sky',
    name: 'Serene Tulsi & Sky Cotton',
    subtitle:
      'Pale creamy tulsi wood beads & sakshi knots resting on a soft powder-blue cotton pouch',
    isDark: false,
    bgGradient: ['#D6E9F8', '#B5D6F0'],
    beadGradient: ['#F3E7D4', '#D4BD9E', '#B59978'],
    previewSwatches: ['#D6E9F8', '#FAF8F3', '#D4BD9E', '#5A3E26'],
    colors: {
      background: '#D6E9F8',
      bgPrimary: '#D6E9F8',
      bgSecondary: '#B5D6F0',
      bgGradient: ['#D6E9F8', '#B5D6F0'],
      surface: '#EFECE3',
      surfaceElevated: '#FAF8F3',
      surfacePressed: '#E8DFD1',
      surfaceCard: '#FAF8F3',
      surfaceRecessed: '#EFECE3',
      primary: '#5A3E26',
      primaryAccent: '#8D6B4A',
      primarySoft: 'rgba(90, 62, 38, 0.12)',
      accentPrimary: '#5A3E26',
      accentSecondary: '#8D6B4A',
      gold: '#8D6B4A',
      goldSoft: 'rgba(141, 107, 74, 0.24)',
      textPrimary: '#2E2016',
      textSecondary: '#6A5C50',
      textMuted: '#7C9DBB',
      textOnAccent: '#FAF8F3',
      border: '#B5D6F0',
      borderSubtle: 'rgba(124, 157, 187, 0.30)',
      borderHairline: 'rgba(124, 157, 187, 0.30)',
      cardBorder: '#B5D6F0',
      cardShadowColor: '#7C9DBB',
      beadGradient: ['#F3E7D4', '#D4BD9E', '#B59978'],
      ringTrack: '#9ABDE0',
      ringProgress: '#FAF8F3',
      ringGlow: 'rgba(255, 255, 255, 0.85)',
      success: '#3E6B52',
      successSoft: '#E3EFE7',
      danger: '#A6443A',
      dangerSoft: '#F8E6E4',
      overlay: 'rgba(46, 32, 22, 0.42)',
      heatmap: {
        0: '#EFECE3',
        1: '#D4BD9E',
        2: '#B59978',
        3: '#8D6B4A',
        4: '#5A3E26',
      },
    },
  },
  tulsi_mala_3d: {
    id: 'tulsi_mala_3d',
    name: 'Sacred 3D Tulsi Mala',
    subtitle:
      'Tactile 3D carved Tulsi wood beads on braided cotton cord — swipe down or tap each bead',
    isDark: false,
    beadGradient: ['#EBD2AA', '#B57B45', '#6E421B'],
    previewSwatches: ['#F6F1E7', '#EFE7D8', '#8C5A2B', '#B8531C'],
    colors: {
      background: '#F6F1E7',
      bgPrimary: '#F6F1E7',
      bgSecondary: '#EFE7D8',
      surface: '#EFE7D8',
      surfaceElevated: '#FBF7EF',
      surfacePressed: '#E8DEC9',
      surfaceCard: '#EFE7D8',
      surfaceRecessed: '#E9E0CE',
      primary: '#8C5A2B',
      primaryAccent: '#B8531C',
      primarySoft: 'rgba(140, 90, 43, 0.14)',
      accentPrimary: '#8C5A2B',
      accentSecondary: '#B8531C',
      gold: '#B8531C',
      goldSoft: 'rgba(184, 83, 28, 0.22)',
      textPrimary: '#2C1E14',
      textSecondary: '#6A5240',
      textMuted: '#987E68',
      textOnAccent: '#FFFDF9',
      border: '#DFD2BC',
      borderSubtle: '#EAE0CE',
      borderHairline: '#EAE0CE',
      cardBorder: '#DFD2BC',
      cardShadowColor: '#8C5A2B',
      beadGradient: ['#EBD2AA', '#B57B45', '#6E421B'],
      ringTrack: '#E3D7C2',
      ringProgress: '#8C5A2B',
      success: '#4B7A58',
      successSoft: '#E6EFE9',
      danger: '#B64B3A',
      dangerSoft: '#FBEAE7',
      overlay: 'rgba(44, 30, 20, 0.44)',
      heatmap: {
        0: '#EFE7D8',
        1: '#E5CAA9',
        2: '#C89563',
        3: '#8C5A2B',
        4: '#B8531C',
      },
    },
  },
};

export const THEME_ORDER: ThemeId[] = [
  'sandalwood',
  'vrindavan',
  'ekadashi',
  'tulsi-sky',
  'tulsi_mala_3d',
];

export const COLORS = THEMES.sandalwood.colors;
export const HEATMAP_COLORS = THEMES.sandalwood.colors.heatmap;

export const FONTS = {
  serifRegular: 'CormorantGaramond_400Regular',
  serifMedium: 'CormorantGaramond_500Medium',
  serifSemiBold: 'CormorantGaramond_600SemiBold',
  serifBold: 'CormorantGaramond_700Bold',
  sansRegular: 'PlusJakartaSans_400Regular',
  sansMedium: 'PlusJakartaSans_500Medium',
  sansSemiBold: 'PlusJakartaSans_600SemiBold',
  sansBold: 'PlusJakartaSans_700Bold',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const RADII = {
  sm: 10,
  md: 16,
  lg: 24,
  full: 9999,
} as const;
