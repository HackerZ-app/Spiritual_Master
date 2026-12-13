import { Ionicons } from '@expo/vector-icons';

export type BadgeId =
  | 'first_round'
  | 'eight_rounds'
  | 'sixteen_rounds'
  | 'streak_7'
  | 'streak_21'
  | 'brahma_muhurta'
  | 'lifetime_108'
  | 'steady_pace'
  | 'streak_30';

export type BadgeTier = 'bronze' | 'silver' | 'gold' | 'sacred';

export type BadgeArtVariant =
  | 'lotus'
  | 'diya'
  | 'mala'
  | 'dawn'
  | 'meditator'
  | 'moon'
  | 'mandala'
  | 'ripple'
  | 'nebula';

export interface BadgePalette {
  skyTop: string;
  skyBottom: string;
  auraCenter: string;
  auraEdge: string;
  accent: string;
  highlight: string;
}

export interface BadgeDefinition {
  id: BadgeId;
  title: string;
  subtitle: string;
  heroValue: string;
  heroUnit: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  tier: BadgeTier;
  artVariant: BadgeArtVariant;
  palette: BadgePalette;
}

export interface EarnedBadgeRecord {
  unlockedAt: string;
}

export type EarnedBadgesMap = Partial<Record<BadgeId, EarnedBadgeRecord>>;

export interface BadgeProgressInput {
  todayRounds: number;
  totalRounds: number;
  currentStreak: number;
}

export interface BadgeProgressStatus {
  current: number;
  target: number;
  ratio: number;
  label: string;
}

export const BADGE_TIER_META: Record<
  BadgeTier,
  { label: string; color: string; softBg: string }
> = {
  bronze: {
    label: 'Bronze',
    color: '#D97706',
    softBg: 'rgba(217, 119, 6, 0.16)',
  },
  silver: {
    label: 'Silver',
    color: '#64748B',
    softBg: 'rgba(100, 116, 139, 0.16)',
  },
  gold: {
    label: 'Gold',
    color: '#EAB308',
    softBg: 'rgba(234, 179, 8, 0.18)',
  },
  sacred: {
    label: 'Sacred',
    color: '#A855F7',
    softBg: 'rgba(168, 85, 247, 0.16)',
  },
};

export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: 'first_round',
    title: 'Welcome to Harinam',
    subtitle: 'First 108 Beads',
    heroValue: '1',
    heroUnit: 'round',
    description:
      'Complete your very first full 108-bead round of the Hare Krishna Mahamantra.',
    icon: 'sparkles',
    tier: 'bronze',
    artVariant: 'lotus',
    palette: {
      skyTop: '#1A1428',
      skyBottom: '#3A1D42',
      auraCenter: '#FBBF24',
      auraEdge: '#EC4899',
      accent: '#F9A8D4',
      highlight: '#FEF3C7',
    },
  },
  {
    id: 'eight_rounds',
    title: 'Steady Sadhaka',
    subtitle: '8-Round Milestone',
    heroValue: '8',
    heroUnit: 'rounds / day',
    description:
      'Complete 8 rounds in a single day, building steady daily absorption in the Holy Name.',
    icon: 'flame',
    tier: 'silver',
    artVariant: 'diya',
    palette: {
      skyTop: '#1C1412',
      skyBottom: '#432018',
      auraCenter: '#FDE047',
      auraEdge: '#EA580C',
      accent: '#FB923C',
      highlight: '#FEF08A',
    },
  },
  {
    id: 'sixteen_rounds',
    title: 'Shuddha Sankalpa',
    subtitle: '16-Round Vow',
    heroValue: '16',
    heroUnit: 'rounds / day',
    description:
      'Complete 16 rounds in a single day — a cherished daily sadhana milestone.',
    icon: 'ribbon',
    tier: 'gold',
    artVariant: 'mala',
    palette: {
      skyTop: '#1E150E',
      skyBottom: '#4A2C12',
      auraCenter: '#FDE68A',
      auraEdge: '#D97706',
      accent: '#FBBF24',
      highlight: '#FFFBEB',
    },
  },
  {
    id: 'streak_7',
    title: 'Saptaha Sevaka',
    subtitle: '7-Day Streak',
    heroValue: '7',
    heroUnit: 'days streak',
    description:
      'Chant consistently for 7 consecutive days without breaking your daily rhythm.',
    icon: 'calendar',
    tier: 'silver',
    artVariant: 'ripple',
    palette: {
      skyTop: '#0D1B2A',
      skyBottom: '#1B3B5A',
      auraCenter: '#67E8F9',
      auraEdge: '#0284C7',
      accent: '#38BDF8',
      highlight: '#E0F2FE',
    },
  },
  {
    id: 'streak_21',
    title: 'Nishtha Tapasvi',
    subtitle: '21-Day Streak',
    heroValue: '21',
    heroUnit: 'days streak',
    description:
      'Maintain a 21-day consecutive chanting streak, cultivating deep steadiness of heart.',
    icon: 'diamond',
    tier: 'sacred',
    artVariant: 'meditator',
    palette: {
      skyTop: '#17112B',
      skyBottom: '#311B5C',
      auraCenter: '#DDD6FE',
      auraEdge: '#7C3AED',
      accent: '#C084FC',
      highlight: '#F5F3FF',
    },
  },
  {
    id: 'brahma_muhurta',
    title: 'Dawn Devotion',
    subtitle: 'Brahma Muhurta',
    heroValue: '4 AM',
    heroUnit: 'brahma muhurta',
    description:
      'Complete a round during the sacred early morning window between 4:00 AM and 6:30 AM.',
    icon: 'sunny',
    tier: 'gold',
    artVariant: 'dawn',
    palette: {
      skyTop: '#1B1D3C',
      skyBottom: '#6D324E',
      auraCenter: '#FDE68A',
      auraEdge: '#F59E0B',
      accent: '#FDBA74',
      highlight: '#FFF7ED',
    },
  },
  {
    id: 'lifetime_108',
    title: 'Maha-Mala Century',
    subtitle: '108 Lifetime Rounds',
    heroValue: '108',
    heroUnit: 'total rounds',
    description:
      'Reach 108 total completed rounds — a full spiritual mala of completed rounds.',
    icon: 'trophy',
    tier: 'sacred',
    artVariant: 'mandala',
    palette: {
      skyTop: '#1F1426',
      skyBottom: '#4E1F3A',
      auraCenter: '#FDE047',
      auraEdge: '#BE185D',
      accent: '#FCD34D',
      highlight: '#FEF9C3',
    },
  },
  {
    id: 'steady_pace',
    title: 'Ekagra Chitta',
    subtitle: 'Mindful Focus',
    heroValue: '1',
    heroUnit: 'mindful round',
    description:
      'Complete a timed round in 5 to 12 minutes (300–720 seconds) with attentive focus.',
    icon: 'hourglass',
    tier: 'bronze',
    artVariant: 'moon',
    palette: {
      skyTop: '#0E1726',
      skyBottom: '#1E3148',
      auraCenter: '#E0F2FE',
      auraEdge: '#3B82F6',
      accent: '#93C5FD',
      highlight: '#F8FAFC',
    },
  },
  {
    id: 'streak_30',
    title: 'Harinam Legend',
    subtitle: '30-Day Streak',
    heroValue: '30',
    heroUnit: 'days streak',
    description:
      'Complete 30 consecutive days of daily Japa — a luminous month of unwavering devotion.',
    icon: 'planet',
    tier: 'sacred',
    artVariant: 'nebula',
    palette: {
      skyTop: '#0F1028',
      skyBottom: '#2B1B54',
      auraCenter: '#FDE68A',
      auraEdge: '#9333EA',
      accent: '#F472B6',
      highlight: '#FEF3C7',
    },
  },
];

export const BADGE_BY_ID: Record<BadgeId, BadgeDefinition> = BADGE_CATALOG.reduce(
  (acc, badge) => {
    acc[badge.id] = badge;
    return acc;
  },
  {} as Record<BadgeId, BadgeDefinition>
);

export function isBrahmaMuhurtaTime(date: Date): boolean {
  const hour = date.getHours();
  const minute = date.getMinutes();
  if (hour === 4 || hour === 5) return true;
  return hour === 6 && minute <= 30;
}

export function isSteadyPaceDuration(durationSec: number | null | undefined): boolean {
  return typeof durationSec === 'number' && durationSec >= 300 && durationSec <= 720;
}

export function getBadgeProgressStatus(
  id: BadgeId,
  progress: BadgeProgressInput
): BadgeProgressStatus {
  const safeToday = Math.max(0, progress.todayRounds);
  const safeTotal = Math.max(0, progress.totalRounds);
  const safeStreak = Math.max(0, progress.currentStreak);

  switch (id) {
    case 'first_round': {
      const current = Math.min(1, safeTotal);
      return {
        current,
        target: 1,
        ratio: current / 1,
        label: `${current} / 1 round`,
      };
    }
    case 'eight_rounds': {
      const current = Math.min(8, safeToday);
      return {
        current,
        target: 8,
        ratio: current / 8,
        label: `${current} / 8 rounds today`,
      };
    }
    case 'sixteen_rounds': {
      const current = Math.min(16, safeToday);
      return {
        current,
        target: 16,
        ratio: current / 16,
        label: `${current} / 16 rounds today`,
      };
    }
    case 'streak_7': {
      const current = Math.min(7, safeStreak);
      return {
        current,
        target: 7,
        ratio: current / 7,
        label: `${current} / 7 days streak`,
      };
    }
    case 'streak_21': {
      const current = Math.min(21, safeStreak);
      return {
        current,
        target: 21,
        ratio: current / 21,
        label: `${current} / 21 days streak`,
      };
    }
    case 'streak_30': {
      const current = Math.min(30, safeStreak);
      return {
        current,
        target: 30,
        ratio: current / 30,
        label: `${current} / 30 days streak`,
      };
    }
    case 'brahma_muhurta':
      return {
        current: 0,
        target: 1,
        ratio: 0,
        label: 'Complete a round 4:00–6:30 AM',
      };
    case 'lifetime_108': {
      const current = Math.min(108, safeTotal);
      return {
        current,
        target: 108,
        ratio: current / 108,
        label: `${current} / 108 total rounds`,
      };
    }
    case 'steady_pace':
      return {
        current: 0,
        target: 1,
        ratio: 0,
        label: 'Finish a timed round in 5–12 min',
      };
  }
}

export function getBadgeProgressHint(
  id: BadgeId,
  progress: BadgeProgressInput
): string {
  return getBadgeProgressStatus(id, progress).label;
}

export function formatBadgeUnlockDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Unlocked';
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
