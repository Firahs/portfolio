import Portfolio from '@/components/Portfolio';
import Achievements from '@/components/Achievements';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPublicData } from '@/lib/db';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Achievements | Shorif Mia - Cybersecurity Portfolio',
  description: 'Competition Results, Awards, CTF Track Records & Professional Recognition of Md. Shorif Mia.',
};

export default async function AchievementsPage() {
  const data = await getPublicData();

  return (
    <Portfolio archive="achievements">
      <Achievements achievements={data.achievements} />
      <Contact profile={data.profile} />
      <Footer profile={data.profile} />
    </Portfolio>
  );
}
