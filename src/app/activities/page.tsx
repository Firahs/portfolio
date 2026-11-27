import Navbar from '@/components/Navbar';
import Activities from '@/components/Activities';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPublicData } from '@/lib/db';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Activities & Leadership | Shorif Mia - Cybersecurity Portfolio',
  description: 'Organizational Roles, Community Contributions, Mentorship & Leadership Experiences of Md. Shorif Mia.',
};

export default async function ActivitiesPage() {
  const data = await getPublicData();

  return (
    <main className="min-h-screen overflow-x-clip bg-[#080909] text-white selection:bg-[#D7FF00]/30 selection:text-white pt-16">
      <Navbar />
      <Activities activities={data.activities} />
      <Contact profile={data.profile} />
      <Footer />
    </main>
  );
}
