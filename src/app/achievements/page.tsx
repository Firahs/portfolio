import Navbar from '@/components/Navbar';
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
    <main className="min-h-screen overflow-x-clip bg-[#080909] text-white selection:bg-[#D7FF00]/30 selection:text-white pt-16">
      <Navbar />
      <Achievements achievements={data.achievements} />
      <Contact profile={data.profile} />
      <Footer />
    </main>
  );
}
