import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import About from '@/components/About';
import Education from '@/components/Education';
import Projects from '@/components/Projects';
import Research from '@/components/Research';
import Certifications from '@/components/Certifications';
import Skillset from '@/components/Skillset';
import Achievements from '@/components/Achievements';
import Activities from '@/components/Activities';
import Gallery from '@/components/Gallery';
import Blog from '@/components/Blog';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { getPublicData } from '@/lib/db';

export default async function Home() {
  const data = await getPublicData();

  return (
    <main className="min-h-screen overflow-x-clip bg-[#080909] text-white selection:bg-[#D7FF00]/30 selection:text-white">
      {/* 1. Header / Navigation Bar */}
      <Navbar />

      {/* 2. Home Page: Hero Section */}
      <Hero
        profile={data.profile}
        stats={data.stats}
      />

      {/* 3. About Me */}
      <About profile={data.profile} />

      {/* 4. Education */}
      <Education education={data.education} />

      {/* 5. Selected Projects */}
      <Projects projects={data.projects} />

      {/* 6. Research & Publications */}
      <Research
        research={data.research}
        publications={data.publications}
        settings={data.researchSettings}
        stats={data.researchStats}
      />

      {/* 7. Certifications & Training */}
      <Certifications certifications={data.certifications} />

      {/* 8. Technical Skillset */}
      <Skillset
        skills={data.skills}
        skillMatrixProfiles={data.skillMatrixProfiles}
        settings={data.skillsetSettings}
        techStack={data.techStack}
        currentlyExploring={data.currentlyExploring}
      />

      {/* 9. Competitive Achievements */}
      <Achievements achievements={data.achievements} />

      {/* 10. Activities & Leadership */}
      <Activities activities={data.activities} />

      {/* 11. Personal Photo Gallery */}
      <Gallery
        galleryItems={data.gallery}
        galleryCategories={data.galleryCategories}
        galleryStats={data.galleryStats}
      />

      {/* 12. Latest Writings / Blog */}
      <Blog blogPosts={data.blog} />

      {/* 13. Contact Me */}
      <Contact profile={data.profile} />

      {/* 14. Footer */}
      <Footer />
    </main>
  );
}
