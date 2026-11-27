import Navbar from '@/components/Navbar';
import Gallery from '@/components/Gallery';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPublicData } from '@/lib/db';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gallery & Archive | Shorif Mia - Cybersecurity Portfolio',
  description: 'Academic Milestones, Community Events, Hackathons & Campus Life of Md. Shorif Mia.',
};

export default async function GalleryPage() {
  const data = await getPublicData();

  return (
    <main className="min-h-screen overflow-x-clip bg-[#080909] text-white selection:bg-[#D7FF00]/30 selection:text-white pt-16">
      <Navbar />
      <Gallery
        galleryItems={data.gallery}
        galleryCategories={data.galleryCategories}
        galleryStats={data.galleryStats}
      />
      <Contact profile={data.profile} />
      <Footer />
    </main>
  );
}
