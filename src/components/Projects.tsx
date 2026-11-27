'use client';

import { useState } from 'react';
import { ExternalLink, ArrowUpRight, FolderGit2, X, CheckCircle2 } from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import { projects, projectCategories, Project } from '../data/projects';

function ProjectThumbnail({
  imageUrl,
  title,
  category,
}: {
  imageUrl?: string;
  title: string;
  category: string;
}) {
  const [imgError, setImgError] = useState(false);

  // Fallback placeholder when no image is uploaded or image load fails
  if (!imageUrl || imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B0D0D] via-[#101212] to-[#141616] relative select-none p-4 overflow-hidden">
        {/* Subtle decorative grid background */}
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #D7FF00 1px, transparent 0)',
            backgroundSize: '16px 16px',
          }}
        />
        <div className="absolute top-2.5 left-3 text-[9px] font-mono text-[#555] tracking-widest uppercase">
          SYS // DEV_SEC
        </div>
        <div className="w-11 h-11 rounded-xl bg-[#141616] border border-[#252828] flex items-center justify-center text-[#D7FF00]/70 mb-1.5 shadow-inner group-hover:border-[#D7FF00]/50 group-hover:text-[#D7FF00] transition-colors">
          <FolderGit2 size={22} />
        </div>
        <span className="text-[10px] font-mono text-[#8E9494] uppercase tracking-wider font-semibold">
          {category}
        </span>
        <div className="absolute bottom-2.5 right-3 text-[9px] font-mono text-[#444]">
          [NO_THUMBNAIL]
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#0A0C0C]">
      <img
        src={imageUrl}
        alt={title}
        onError={() => setImgError(true)}
        className="w-full h-full object-cover object-top sm:object-center transition-transform duration-500 ease-out group-hover:scale-105"
      />
      {/* Dark gradient overlay fading into card background */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-[#111313]/60 to-transparent pointer-events-none" />
      {/* Subtle bottom blur strip for ultra-smooth transition */}
      <div className="absolute bottom-0 left-0 right-0 h-6 bg-gradient-to-t from-[#111313] to-transparent backdrop-blur-[1.5px] pointer-events-none" />
    </div>
  );
}

export default function Projects({ projects: customProjects }: { projects?: Project[] } = {}) {
  const allProjects = customProjects || projects;
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'featured' | 'all'>('featured');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // 1. Filter projects based on activeCategory
  const filteredProjects = activeCategory === 'All'
    ? allProjects
    : allProjects.filter((p) => p.category === activeCategory);

  // 2. Select first 3 featured projects dynamically (gracefully fill if < 3 featured)
  const getFeatured3 = (items: Project[]) => {
    const featured = items.filter((p) => p.featured);
    if (featured.length >= 3) {
      return featured.slice(0, 3);
    }
    const nonFeatured = items.filter((p) => !p.featured);
    return [...featured, ...nonFeatured].slice(0, 3);
  };

  // 3. Determine visible projects based on viewMode
  const visibleProjects = viewMode === 'featured'
    ? getFeatured3(filteredProjects)
    : filteredProjects;

  return (
    <section
      id="projects"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-10 lg:pb-8 bg-[#080909] relative flex flex-col justify-start scroll-mt-16"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4 lg:mb-3">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                PORTFOLIO
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white tracking-tight leading-tight">
              SELECTED PROJECTS
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium">
              Things I&apos;ve Built &amp; Experimented With.
            </p>
          </div>

          {/* Top-Right: Showing X of Y + Neon Lime Outlined View All Projects Button */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start md:self-end">
            <span className="text-xs font-mono text-[#8F9499]">
              Showing <span className="text-[#D7FF00] font-bold">{visibleProjects.length}</span> of{' '}
              <span className="text-white font-bold">{filteredProjects.length}</span> projects
            </span>

            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'featured' ? 'all' : 'featured')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#D7FF00] bg-[#D7FF00]/10 hover:bg-[#D7FF00] text-[#D7FF00] hover:text-black font-mono text-xs font-bold shadow-[0_0_12px_rgba(215,255,0,0.2)] hover:shadow-[0_0_20px_rgba(215,255,0,0.4)] transition-all duration-200 cursor-pointer"
            >
              <span>{viewMode === 'featured' ? 'View All Projects' : '← Featured Showcase'}</span>
              <ArrowUpRight size={13} className={`transition-transform duration-200 ${viewMode === 'all' ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 mb-5 lg:mb-4 pb-2.5 lg:pb-2 border-b border-[#222526] overflow-x-auto no-scrollbar">
          {projectCategories.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  setActiveCategory(category);
                }}
                className={`text-xs font-mono px-3 py-1.5 min-h-[38px] sm:min-h-0 whitespace-nowrap shrink-0 rounded transition-all duration-200 cursor-pointer ${
                  isSelected
                    ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                    : 'bg-[#111313] text-[#A5A5A5] border border-[#2D3030] hover:text-white hover:border-[#D7FF00]/40'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Projects Grid: 3 columns on Desktop (single row in featured mode), 2 on Tablet, 1 on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 xl:gap-6 items-stretch">
          {visibleProjects.map((project) => (
            <div
              key={project.id}
              className="relative bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/60 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-[0_12px_36px_rgba(0,0,0,0.8),0_0_24px_rgba(215,255,0,0.12)] transition-all duration-300 group h-full"
            >
              {/* Subtle top neon lime accent line on hover */}
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D7FF00]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20" />

              <div>
                {/* A. Thumbnail Image Area with Gradient Fade & Blur */}
                <div className="relative w-full aspect-video lg:aspect-auto lg:h-40 xl:h-44 border-b border-[#1E2223] overflow-hidden bg-[#0A0C0C]">
                  <ProjectThumbnail
                    imageUrl={project.imageUrl}
                    title={project.title}
                    category={project.category}
                  />

                  {/* Quick Details Button on top-right of image */}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="absolute top-2.5 right-2.5 z-10 px-2.5 py-1 rounded bg-[#0A0C0C]/85 backdrop-blur-md border border-[#2A2E2E] text-[#A5A5A5] hover:text-[#D7FF00] hover:border-[#D7FF00]/50 text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer shadow-sm group-hover:border-[#D7FF00]/40"
                    title="View full details"
                  >
                    <span>Details</span>
                    <ArrowUpRight size={11} />
                  </button>
                </div>

                {/* B. Project Information */}
                <div className="p-4 flex flex-col justify-between space-y-2.5">
                  <div className="space-y-1.5">
                    {/* Category Badge & Featured Tag */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#181B1C] text-[#D7FF00] border border-[#2D3030] font-semibold tracking-wide">
                        {project.category}
                      </span>
                      {project.featured && (
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#D7FF00] text-black font-extrabold tracking-wider">
                          FEATURED
                        </span>
                      )}
                    </div>

                    {/* Project Title */}
                    <h3
                      onClick={() => setSelectedProject(project)}
                      className="text-base sm:text-[17px] font-extrabold text-white group-hover:text-[#D7FF00] transition-colors cursor-pointer line-clamp-1 leading-snug"
                      title={project.title}
                    >
                      {project.title}
                    </h3>

                    {/* Short Description (2 lines max) */}
                    <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-2 min-h-[36px]">
                      {project.description}
                    </p>
                  </div>

                  {/* Technology Stack Tags */}
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {project.techStack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="text-[10px] font-mono bg-[#080909] border border-[#222526] text-[#A5A5A5] px-2 py-0.5 rounded"
                      >
                        {tech}
                      </span>
                    ))}
                    {project.techStack.length > 4 && (
                      <span className="text-[10px] font-mono text-[#666] self-center">
                        +{project.techStack.length - 4}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Links & View Details Footer Button */}
              <div className="px-4 py-2.5 bg-[#0D0E0E] border-t border-[#1E2223] flex items-center justify-between text-xs mt-1.5">
                <div className="flex items-center gap-3">
                  {project.github && (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] flex items-center gap-1.5 transition-colors"
                      title="GitHub Repository"
                    >
                      <GithubIcon size={13} />
                      <span>Code</span>
                    </a>
                  )}
                  {project.liveDemo && (
                    <a
                      href={project.liveDemo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] flex items-center gap-1.5 transition-colors"
                      title="Live Demo"
                    >
                      <ExternalLink size={13} />
                      <span>Demo</span>
                    </a>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedProject(project)}
                  className="text-xs font-mono font-bold text-[#D7FF00] hover:underline flex items-center gap-1 ml-auto group/btn cursor-pointer"
                >
                  <span>View Details</span>
                  <ArrowUpRight size={13} className="group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Return Button at Bottom when in 'all' view mode */}
        {viewMode === 'all' && (
          <div className="flex justify-center mt-8">
            <button
              type="button"
              onClick={() => {
                setViewMode('featured');
                document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] flex items-center gap-1.5 transition-colors cursor-pointer py-1.5 px-3 rounded border border-transparent hover:border-[#2D3030]"
            >
              <span>Back to Featured 3 Projects ↑</span>
            </button>
          </div>
        )}

      </div>

      {/* Project Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111313] border border-[#303030] rounded-xl max-w-2xl w-full p-6 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedProject(null)}
              className="absolute top-5 right-5 text-[#A5A5A5] hover:text-white p-1.5 rounded-lg hover:bg-[#1F2222] transition-colors"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>

            {/* Modal Thumbnail if available */}
            {selectedProject.imageUrl && (
              <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-[#2B2E2E] mb-5 bg-[#0A0C0C]">
                <img
                  src={selectedProject.imageUrl}
                  alt={selectedProject.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="flex items-center gap-2">
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#080909] text-[#D7FF00] border border-[#303030]">
                {selectedProject.category}
              </span>
              {selectedProject.featured && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D7FF00] text-black font-extrabold tracking-wider">
                  FEATURED
                </span>
              )}
            </div>

            <h3 className="text-2xl font-extrabold text-white mt-3">
              {selectedProject.title}
            </h3>
            {selectedProject.subtitle && (
              <p className="text-sm font-mono text-[#A5A5A5] mt-1">
                {selectedProject.subtitle}
              </p>
            )}

            <p className="text-sm text-[#C5C5C5] mt-4 leading-relaxed">
              {selectedProject.longDescription || selectedProject.description}
            </p>

            {/* Highlights */}
            {selectedProject.highlights && selectedProject.highlights.length > 0 && (
              <div className="mt-6 pt-5 border-t border-[#303030]">
                <h4 className="text-xs font-mono text-[#D7FF00] uppercase tracking-wider mb-3">
                  Key Technical Highlights &amp; Findings
                </h4>
                <ul className="space-y-2">
                  {selectedProject.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#E0E0E0]">
                      <CheckCircle2 size={16} className="text-[#D7FF00] flex-shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tech Stack */}
            <div className="mt-6 pt-4 border-t border-[#303030]">
              <span className="text-xs font-mono text-[#777777] uppercase block mb-2">Technologies Used</span>
              <div className="flex flex-wrap gap-2">
                {selectedProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono bg-[#080909] border border-[#303030] text-white px-2.5 py-1 rounded"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 flex items-center justify-end gap-3 pt-4 border-t border-[#303030]">
              {selectedProject.github && (
                <a
                  href={selectedProject.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#080909] border border-[#303030] hover:border-[#D7FF00] text-white text-xs font-mono px-4 py-2.5 rounded transition-colors"
                >
                  <GithubIcon size={15} />
                  <span>View Repository</span>
                </a>
              )}
              {selectedProject.liveDemo && (
                <a
                  href={selectedProject.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#D7FF00] text-black font-extrabold text-xs font-mono px-4 py-2.5 rounded hover:bg-[#cbf500] transition-colors"
                >
                  <ExternalLink size={15} />
                  <span>Launch Live Demo</span>
                </a>
              )}
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
