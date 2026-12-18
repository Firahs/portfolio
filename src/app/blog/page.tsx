import Portfolio from '@/components/Portfolio';
import Blog from '@/components/Blog';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPublicData } from '@/lib/db';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Blog & Publications | Shorif Mia - Cybersecurity Researcher',
  description: 'Technical breakdowns, CTF writeups, vulnerability research, and practical security tutorials by Md. Shorif Mia.',
};

export default async function BlogPage() {
  const data = await getPublicData();

  return (
    <Portfolio archive="blog">
      <Blog blogPosts={data.blog} />
      <Contact profile={data.profile} />
      <Footer profile={data.profile} />
    </Portfolio>
  );
}
