import Portfolio from '@/components/Portfolio';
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
    <Portfolio archive="activities">
      <Activities activities={data.activities} />
      <Contact profile={data.profile} />
      <Footer profile={data.profile} />
    </Portfolio>
  );
}
