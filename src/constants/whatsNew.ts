// Bump `id` and update `slides` whenever shipping a new EAS OTA update so users see the new tour once.
import { Ionicons } from '@expo/vector-icons';

export interface WhatsNewSlide {
  id: string;
  badge?: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  ctaLabel?: string;
  ctaRoute?: string;
}

export interface WhatsNewRelease {
  id: string;
  versionLabel: string;
  headline: string;
  slides: WhatsNewSlide[];
}

export const CURRENT_WHATS_NEW: WhatsNewRelease = {
  id: '2026-12-sacred-tulsi-3d-v1',
  versionLabel: 'v1.0.0',
  headline: "What's New in Harinam Japa",
  slides: [
    {
      id: 'tulsi-mala-3d',
      badge: 'New Theme',
      title: 'Sacred 3D Tulsi Mala',
      description:
        'Experience chanting on a tactile 3D wooden mala you can pull down bead by bead.',
      icon: 'color-palette-outline',
      ctaLabel: 'Try Theme',
      ctaRoute: '/theme',
    },
    {
      id: 'daily-shlokas-108',
      badge: '108 Verses',
      title: '108 Unique Daily Shlokas',
      description:
        'Complete your Daily Goal to unlock a new Bhagavad-gita, Bhagavatam, or Siksastakam verse—with a 45s auto-close reveal.',
      icon: 'book-outline',
    },
    {
      id: 'sacred-badges-grid',
      badge: 'Profile',
      title: '3×3 Sacred Sadhana Badges',
      description:
        'Collect glowing devotional artwork badges as your streaks and rounds grow.',
      icon: 'ribbon-outline',
      ctaLabel: 'View Badges',
      ctaRoute: '/account',
    },
    {
      id: 'sadhana-day-timer',
      badge: 'Refined',
      title: '3:00 AM Sadhana Day & Compact Timer',
      description:
        'Days now roll over at 3:00 AM, and your round timer shrinks cleanly while chanting.',
      icon: 'timer-outline',
    },
  ],
};
