import Portfolio from '@/components/Portfolio';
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
    <Portfolio archive="gallery">
      <Gallery
        galleryItems={data.gallery}
        galleryCategories={data.galleryCategories}
        galleryStats={data.galleryStats}
      />
      <Contact profile={data.profile} />
      <Footer profile={data.profile} />
    </Portfolio>
  );
}
