import type { Activity } from '@/data/activities';
import ExperienceList from './ExperienceList';

export default function Activities({ activities }: { activities: Activity[] }) {
  return <ExperienceList title="Activities" items={activities} />;
}
