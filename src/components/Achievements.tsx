import type { Achievement } from '@/data/achievements';
import ExperienceList from './ExperienceList';

export default function Achievements({ achievements }: { achievements: Achievement[] }) {
  return <ExperienceList title="Achievements" items={achievements} />;
}
