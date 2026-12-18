import type { profile } from '@/data/profile';

export type Profile = Omit<typeof profile, 'stats' | 'techStack' | 'currentlyExploring' | 'social'> & {
  social: Partial<typeof profile.social>;
  terminalLines?: string[];
  focusAreas?: string[];
};
