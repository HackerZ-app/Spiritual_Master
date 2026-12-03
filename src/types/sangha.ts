export interface UserProfile {
  id: string;
  display_name: string;
  avatar_seed: string;
  current_streak: number;
  longest_streak: number;
  total_rounds: number;
  total_points: number;
  is_sadhana_public: boolean;
  updated_at: string;
}

export interface PublicDevoteeSadhana {
  profile: UserProfile;
  isPrivate: boolean;
  dailyRecords: Record<string, import('./japa').DailyRecord>;
}

export interface SanghaPost {
  id: string;
  user_id: string;
  rounds_shared: number;
  daily_goal: number;
  streak_count: number;
  reflection_note: string | null;
  haribol_count: number;
  created_at: string;
  display_name: string;
  avatar_seed?: string;
  has_encouraged: boolean;
}

export interface SanghaFeedResult {
  posts: SanghaPost[];
  collectiveRoundsToday: number;
}

export interface AdminUserRecord {
  user_id: string;
  email: string;
  display_name: string;
  avatar_seed: string;
  current_streak: number;
  longest_streak: number;
  total_rounds: number;
  total_points: number;
  is_sadhana_public: boolean;
  created_at: string;
  last_sign_in_at: string | null;
  updated_at: string;
}
