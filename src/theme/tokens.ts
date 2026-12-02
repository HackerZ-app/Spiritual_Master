export type ThemeId = 'sandalwood' | 'vrindavan' | 'ekadashi';

export interface ThemePalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfacePressed: string;
  primary: string;
  primaryAccent: string;
  primarySoft: string;
  gold: string;
  goldSoft: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderSubtle: string;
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
  colors: ThemePalette;
}

export const THEMES: Record<ThemeId, AppTheme> = {
  sandalwood: {
    id: 'sandalwood',
    name: 'Sandalwood & Saffron',
    subtitle: 'Warm cream, sacred saffron & sandalwood',
    isDark: false,
    colors: {
      background: '#FAF6F0',
      surface: '#F3ECE0',
      surfaceElevated: '#FFFDF9',
      surfacePressed: '#F6EFE3',
      primary: '#D97706',
      primaryAccent: '#E07A5F',
      primarySoft: '#FDECD6',
      gold: '#C59B43',
      goldSoft: '#EFE3C6',
      textPrimary: '#3D2C2E',
      textSecondary: '#745E5A',
      textMuted: '#9B8780',
      border: '#E6DAC7',
      borderSubtle: '#EFE6D8',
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
    colors: {
      background: '#FDF8F6',
      surface: '#F7ECEE',
      surfaceElevated: '#FFFBFC',
      surfacePressed: '#F3E3E7',
      primary: '#BE185D',
      primaryAccent: '#DB2777',
      primarySoft: '#FCE7F3',
      gold: '#B7794B',
      goldSoft: '#F3DFD7',
      textPrimary: '#3B1D2A',
      textSecondary: '#6F4959',
      textMuted: '#9B7A88',
      border: '#EAD4DC',
      borderSubtle: '#F2E3E8',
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
    colors: {
      background: '#141218',
      surface: '#1E1B24',
      surfaceElevated: '#26222E',
      surfacePressed: '#2F2A38',
      primary: '#F59E0B',
      primaryAccent: '#FBBF24',
      primarySoft: 'rgba(245, 158, 11, 0.16)',
      gold: '#D4A853',
      goldSoft: 'rgba(212, 168, 83, 0.22)',
      textPrimary: '#F5EFE6',
      textSecondary: '#C4B9AD',
      textMuted: '#8E847C',
      border: '#353040',
      borderSubtle: '#2A2634',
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
};

export const THEME_ORDER: ThemeId[] = ['sandalwood', 'vrindavan', 'ekadashi'];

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
