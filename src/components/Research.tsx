'use client';

import { useState, useEffect } from 'react';
import {
  BookOpen,
  GraduationCap,
  Calendar,
  Building2,
  FileText,
  ExternalLink,
  Tag,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowUpRight,
  X,
  FileDown,
  Layers,
  ShieldCheck,
  Search,
  BookCheck,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { GithubIcon } from './SocialIcons';
import { Research as ResearchType, Publication, ResearchSettings, ResearchStats } from '../data/research';

interface ResearchProps {
  research?: ResearchType[];
  publications?: Publication[];
  settings?: ResearchSettings;
  stats?: ResearchStats;
}

export default function Research({
  research: customResearch,
  publications: customPublications,
  settings: customSettings,
  stats: customStats,
}: ResearchProps = {}) {
  const allResearch: any[] = customResearch || [];
  const allPublications: any[] = customPublications || [];

  // Settings
  const settings: ResearchSettings = customSettings || {
    scholarUrl: '',
    scholarEnabled: true,
    scholarButtonText: 'Google Scholar Profile',
    featuredResearchLimit: 4,
    featuredPublicationsLimit: 2,
  };

  // View mode toggle
  const [researchViewAll, setResearchViewAll] = useState(false);

  // Modals / Detail View State
  const [selectedResearch, setSelectedResearch] = useState<any | null>(null);
  const [selectedPublication, setSelectedPublication] = useState<any | null>(null);

  // Close modals on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedResearch(null);
        setSelectedPublication(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Status badge styling
  const statusStyles: Record<string, { bg: string; text: string; border: string }> = {
    Ongoing: { bg: 'bg-[#D7FF00]/10', text: 'text-[#D7FF00]', border: 'border-[#D7FF00]/40' },
    Exploring: { bg: 'bg-cyan-950/40', text: 'text-cyan-400', border: 'border-cyan-800/60' },
    Submitted: { bg: 'bg-purple-950/40', text: 'text-purple-400', border: 'border-purple-800/60' },
    Published: { bg: 'bg-emerald-950/40', text: 'text-emerald-400', border: 'border-emerald-800/60' },
    Completed: { bg: 'bg-blue-950/40', text: 'text-blue-400', border: 'border-blue-800/60' },
  };

  // Dynamic Statistics
  const dynamicStats: ResearchStats = customStats || {
    totalResearch: allResearch.length,
    publishedPapers: allPublications.filter((p) => p.status === 'Published').length,
    ongoingResearch: allResearch.filter((r) => r.status === 'Ongoing').length,
    researchAreas: new Set(allResearch.map((r) => r.domain).filter(Boolean)).size,
  };

  // Filtering: Show only 2 featured research items initially to fit cleanly in 100vh
  const featuredResearch = allResearch.filter((r) => r.featured !== false);
  const displayedResearch = researchViewAll
    ? allResearch
    : (featuredResearch.length > 0 ? featuredResearch : allResearch).slice(0, 2);

  return (
    <section
      id="research"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-6 lg:pb-4 bg-[#080909] relative flex flex-col justify-start scroll-mt-16 border-t border-[#1C1F20]"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">
        
        {/* ================= SECTION HEADER & GOOGLE SCHOLAR ================= */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 mb-4 lg:mb-3">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                ACADEMIC PORTFOLIO &amp; EXPLORATION
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white tracking-tight leading-tight">
              RESEARCH &amp; PUBLICATIONS
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 max-w-2xl font-medium">
              Investigating Cybersecurity, Agentic AI Architectures, Protocol Security &amp; Automated Vulnerability Assessment.
            </p>
          </div>

          {/* Top-Right: Google Scholar Integration Button */}
          <div className="flex items-center gap-3 self-start lg:self-end">
            {settings.scholarEnabled !== false && settings.scholarUrl ? (
              <a
                href={settings.scholarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-[#111313] hover:bg-[#D7FF00] text-[#D7FF00] hover:text-black border border-[#D7FF00]/60 hover:border-[#D7FF00] font-mono text-xs font-bold shadow-[0_0_15px_rgba(215,255,0,0.15)] hover:shadow-[0_0_25px_rgba(215,255,0,0.4)] transition-all duration-200 cursor-pointer"
                title="Open Google Scholar Profile"
              >
                <GraduationCap size={16} className="transition-transform group-hover:scale-110" />
                <span>{settings.scholarButtonText || 'Google Scholar Profile'}</span>
                <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ) : (
              <div
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#111313] border border-[#262828] text-[#777777] font-mono text-xs cursor-default"
                title="Google Scholar Profile pending publication indexing"
              >
                <GraduationCap size={15} />
                <span>{settings.scholarButtonText || 'Google Scholar Profile'}</span>
              </div>
            )}
          </div>
        </div>

        {/* ================= 4 COMPACT DYNAMIC RESEARCH STATISTICS ================= */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-4 lg:mb-3.5">
          {/* 1. Total Research */}
          <div className="bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/40 rounded-xl p-2.5 sm:p-3 flex items-center justify-between transition-all group">
            <div>
              <span className="text-[10px] font-mono text-[#777777] uppercase tracking-wider block">
                Total Research
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white font-mono mt-0.5 block group-hover:text-[#D7FF00] transition-colors">
                {String(dynamicStats.totalResearch).padStart(2, '0')}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-[#0C0D0D] border border-[#232526] flex items-center justify-center text-[#D7FF00]/80 group-hover:text-[#D7FF00] group-hover:border-[#D7FF00]/40 transition-all flex-shrink-0">
              <Layers size={15} />
            </div>
          </div>

          {/* 2. Published Papers */}
          <div className="bg-[#111313] border border-[#252828] hover:border-emerald-500/40 rounded-xl p-2.5 sm:p-3 flex items-center justify-between transition-all group">
            <div>
              <span className="text-[10px] font-mono text-[#777777] uppercase tracking-wider block">
                Published Papers
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white font-mono mt-0.5 block group-hover:text-emerald-400 transition-colors">
                {String(dynamicStats.publishedPapers).padStart(2, '0')}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-[#0C0D0D] border border-[#232526] flex items-center justify-center text-emerald-400/80 group-hover:text-emerald-400 group-hover:border-emerald-500/40 transition-all flex-shrink-0">
              <BookCheck size={15} />
            </div>
          </div>

          {/* 3. Ongoing Research */}
          <div className="bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/40 rounded-xl p-2.5 sm:p-3 flex items-center justify-between transition-all group">
            <div>
              <span className="text-[10px] font-mono text-[#777777] uppercase tracking-wider block">
                Ongoing Research
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white font-mono mt-0.5 block group-hover:text-[#D7FF00] transition-colors">
                {String(dynamicStats.ongoingResearch).padStart(2, '0')}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-[#0C0D0D] border border-[#232526] flex items-center justify-center text-[#D7FF00]/80 group-hover:text-[#D7FF00] group-hover:border-[#D7FF00]/40 transition-all flex-shrink-0">
              <Clock size={15} />
            </div>
          </div>

          {/* 4. Research Areas */}
          <div className="bg-[#111313] border border-[#252828] hover:border-cyan-500/40 rounded-xl p-2.5 sm:p-3 flex items-center justify-between transition-all group">
            <div>
              <span className="text-[10px] font-mono text-[#777777] uppercase tracking-wider block">
                Research Areas
              </span>
              <span className="text-lg sm:text-xl font-extrabold text-white font-mono mt-0.5 block group-hover:text-cyan-400 transition-colors">
                {String(dynamicStats.researchAreas).padStart(2, '0')}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-[#0C0D0D] border border-[#232526] flex items-center justify-center text-cyan-400/80 group-hover:text-cyan-400 group-hover:border-cyan-500/40 transition-all flex-shrink-0">
              <Sparkles size={15} />
            </div>
          </div>
        </div>

        {/* ================= RESEARCH PROJECTS SECTION ================= */}
        <div>
          {/* Subheader with View More Toggle */}
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                Active &amp; Exploratory Research Projects
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#D7FF00]">
                Showing {displayedResearch.length} of {allResearch.length}
              </span>
            </div>

            {allResearch.length > 2 && (
              <button
                type="button"
                onClick={() => setResearchViewAll(!researchViewAll)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#D7FF00]/40 hover:border-[#D7FF00] bg-[#D7FF00]/5 hover:bg-[#D7FF00]/15 text-[#D7FF00] text-xs font-mono font-semibold transition-all cursor-pointer"
              >
                <span>{researchViewAll ? '← Show Featured' : 'View More'}</span>
                <ArrowUpRight size={13} className={researchViewAll ? 'rotate-180' : ''} />
              </button>
            )}
          </div>

          {/* Research Cards Grid: 2 columns on desktop/tablet, 1 on mobile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 lg:gap-4 items-stretch">
            {displayedResearch.map((item) => {
              const statusStyle = statusStyles[item.status] || {
                bg: 'bg-[#181B1C]',
                text: 'text-[#A5A5A5]',
                border: 'border-[#2D3030]',
              };

              const thumbUrl = item.thumbnailUrl || item.thumbnail_url;

              return (
                <div
                  key={item.id}
                  className="relative bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/50 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-[0_10px_30px_rgba(0,0,0,0.7),0_0_20px_rgba(215,255,0,0.08)] transition-all duration-300 group h-full"
                >
                  {/* Subtle top neon lime hairline on hover */}
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D7FF00]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-20" />

                  <div>
                    {/* Compact Research Thumbnail Banner */}
                    <div className="relative h-28 w-full bg-[#0A0C0C] border-b border-[#1E2223] overflow-hidden">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={item.title}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center relative select-none">
                          <div
                            className="absolute inset-0 opacity-[0.06] pointer-events-none"
                            style={{
                              backgroundImage:
                                'radial-gradient(circle at 1px 1px, #D7FF00 1px, transparent 0)',
                              backgroundSize: '16px 16px',
                            }}
                          />
                          <div className="relative z-10 flex items-center gap-2 text-[#777777]">
                            <div className="w-7 h-7 rounded bg-[#141616] border border-[#252828] flex items-center justify-center text-[#D7FF00]/80">
                              <BookOpen size={14} />
                            </div>
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#888888] font-bold">
                              {item.domain || 'Research'}
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-[#111313]/25 to-transparent pointer-events-none" />

                      {/* Overlaid Domain & Status Badges */}
                      <div className="absolute top-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-black/80 backdrop-blur-md border border-[#2A2E2E] text-[#D7FF00] truncate">
                          <Tag size={10} className="flex-shrink-0" />
                          <span className="truncate">{item.domain}</span>
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border backdrop-blur-md flex-shrink-0 ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
                        >
                          {item.status}
                        </span>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="p-3 sm:p-3.5 pb-0">
                      {/* Research Title */}
                      <h3 className="text-sm sm:text-[15px] font-extrabold text-white group-hover:text-[#D7FF00] transition-colors leading-snug line-clamp-1">
                        {item.title}
                      </h3>

                      {/* Institution/Lab & Duration */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#777777] mt-1">
                        <span className="flex items-center gap-1 min-w-0">
                          <Building2 size={12} className="text-[#A5A5A5] flex-shrink-0" />
                          <span className="truncate">{item.affiliation}</span>
                        </span>
                        <span className="flex items-center gap-1 flex-shrink-0">
                          <Calendar size={12} className="text-[#A5A5A5]" />
                          <span>{item.date}</span>
                        </span>
                      </div>

                      {/* Description / Abstract snippet */}
                      <p className="text-xs text-[#9CA3AF] mt-1.5 leading-relaxed line-clamp-2">
                        {item.description || item.abstract}
                      </p>

                      {/* Keywords / Topic Tags */}
                      {item.keywords && item.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {item.keywords.slice(0, 4).map((kw: string) => (
                            <span
                              key={kw}
                              className="text-[10px] font-mono bg-[#0C0D0D] text-[#8F9499] border border-[#232526] px-2 py-0.5 rounded"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions & Links Footer */}
                  <div className="mt-2.5 mx-3 sm:mx-3.5 mb-3 pt-2 border-t border-[#1E2223] flex items-center justify-between gap-2 text-xs font-mono">
                    {/* Research Details Modal Trigger */}
                    <button
                      type="button"
                      onClick={() => setSelectedResearch(item)}
                      className="inline-flex items-center gap-1.5 text-[11px] text-[#A5A5A5] hover:text-[#D7FF00] transition-colors cursor-pointer"
                      title="View complete abstract & details"
                    >
                      <BookOpen size={12} />
                      <span>Research Details</span>
                    </button>

                    {/* Link Badges: PDF, Code, Read Paper */}
                    <div className="flex items-center gap-1.5">
                      {item.pdfUrl && (
                        <a
                          href={item.pdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#181B1C] hover:bg-[#D7FF00] text-[#A5A5A5] hover:text-black border border-[#2D3030] hover:border-[#D7FF00] text-[10px] font-mono transition-colors"
                          title="Download / View PDF"
                        >
                          <FileDown size={11} />
                          <span>PDF</span>
                        </a>
                      )}

                      {item.githubUrl && (
                        <a
                          href={item.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#181B1C] hover:bg-[#D7FF00] text-[#A5A5A5] hover:text-black border border-[#2D3030] hover:border-[#D7FF00] text-[10px] font-mono transition-colors"
                          title="Open Code Repository"
                        >
                          <GithubIcon size={11} />
                          <span>Code</span>
                        </a>
                      )}

                      {item.paperUrl && (
                        <a
                          href={item.paperUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#D7FF00]/10 hover:bg-[#D7FF00] text-[#D7FF00] hover:text-black border border-[#D7FF00]/40 text-[10px] font-mono font-semibold transition-all"
                          title="Read Published Paper"
                        >
                          <span>Read Paper</span>
                          <ExternalLink size={10} />
                        </a>
                      )}
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= RESEARCH DETAILS MODAL ================= */}
      {selectedResearch && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedResearch(null)}
        >
          <div
            className="bg-[#0E1010] border border-[#2D3133] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(215,255,0,0.12)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#080909] px-5 sm:px-6 py-4 border-b border-[#252828] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#D7FF00]">
                    {selectedResearch.domain}
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400">
                    ● {selectedResearch.status}
                  </span>
                </div>
                <h4 className="font-extrabold text-white text-sm sm:text-base line-clamp-1">
                  {selectedResearch.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setSelectedResearch(null)}
                className="p-1.5 rounded-lg bg-[#161818] border border-[#303030] text-[#A5A5A5] hover:text-white hover:border-red-500/50 hover:bg-red-500/10 transition-colors flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-[#0A0B0B]">
              {/* Full Research Thumbnail if uploaded */}
              {(selectedResearch.thumbnailUrl || selectedResearch.thumbnail_url) && (
                <div className="relative w-full aspect-video max-h-64 rounded-lg overflow-hidden border border-[#232526] bg-[#080909]">
                  <img
                    src={selectedResearch.thumbnailUrl || selectedResearch.thumbnail_url}
                    alt={selectedResearch.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Institution and Timeline */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-lg bg-[#111313] border border-[#232526]">
                <div className="flex items-center gap-2.5">
                  <Building2 size={16} className="text-[#D7FF00]" />
                  <div>
                    <span className="text-[10px] font-mono text-[#777] uppercase block">Institution / Laboratory</span>
                    <span className="text-xs font-semibold text-white">{selectedResearch.affiliation}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar size={16} className="text-[#D7FF00]" />
                  <div>
                    <span className="text-[10px] font-mono text-[#777] uppercase block">Timeline / Duration</span>
                    <span className="text-xs font-semibold text-white">{selectedResearch.date}</span>
                  </div>
                </div>
              </div>

              {/* Complete Abstract */}
              <div>
                <h5 className="text-xs font-mono text-[#D7FF00] uppercase tracking-wider mb-2 font-bold flex items-center gap-1.5">
                  <FileText size={14} />
                  <span>Research Abstract &amp; Problem Formulation</span>
                </h5>
                <p className="text-xs sm:text-sm text-[#CCCCCC] leading-relaxed bg-[#0F1111] p-4 rounded-lg border border-[#202324]">
                  {selectedResearch.abstract}
                </p>
              </div>

              {/* Keywords */}
              {selectedResearch.keywords && selectedResearch.keywords.length > 0 && (
                <div>
                  <h5 className="text-xs font-mono text-[#A5A5A5] uppercase tracking-wider mb-2 font-semibold">
                    Core Methodologies &amp; Topic Tags
                  </h5>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedResearch.keywords.map((kw: string) => (
                      <span
                        key={kw}
                        className="text-xs font-mono bg-[#111313] text-[#D7FF00] border border-[#2A2E2F] px-2.5 py-1 rounded"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer with Actions */}
            <div className="bg-[#080909] px-5 sm:px-6 py-3.5 border-t border-[#252828] flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                {selectedResearch.pdfUrl && (
                  <a
                    href={selectedResearch.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#181B1C] hover:bg-[#D7FF00] text-[#E0E0E0] hover:text-black border border-[#303030] hover:border-[#D7FF00] transition-colors"
                  >
                    <FileDown size={13} />
                    <span>Download PDF</span>
                  </a>
                )}
                {selectedResearch.githubUrl && (
                  <a
                    href={selectedResearch.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#181B1C] hover:bg-[#D7FF00] text-[#E0E0E0] hover:text-black border border-[#303030] hover:border-[#D7FF00] transition-colors"
                  >
                    <GithubIcon size={13} />
                    <span>View Repository</span>
                  </a>
                )}
                {selectedResearch.paperUrl && (
                  <a
                    href={selectedResearch.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#D7FF00] text-black font-bold hover:bg-[#cbf500] transition-colors"
                  >
                    <span>Read Paper</span>
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedResearch(null)}
                className="px-4 py-1.5 rounded bg-[#161818] border border-[#303030] text-xs font-mono text-white hover:border-[#D7FF00] hover:text-[#D7FF00] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PUBLICATION DETAILS MODAL ================= */}
      {selectedPublication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedPublication(null)}
        >
          <div
            className="bg-[#0E1010] border border-[#2D3133] rounded-xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(215,255,0,0.12)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-[#080909] px-5 sm:px-6 py-4 border-b border-[#252828] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#161818] border border-[#303030] text-[#D7FF00]">
                    {selectedPublication.type}
                  </span>
                  {selectedPublication.publisher && (
                    <span className="text-[10px] font-mono text-[#A5A5A5]">
                      {selectedPublication.publisher}
                    </span>
                  )}
                  <span className="text-[10px] font-mono text-[#777]">
                    • {selectedPublication.year}
                  </span>
                </div>
                <h4 className="font-extrabold text-white text-sm sm:text-base line-clamp-1">
                  {selectedPublication.title}
                </h4>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPublication(null)}
                className="p-1.5 rounded-lg bg-[#161818] border border-[#303030] text-[#A5A5A5] hover:text-white hover:border-red-500/50 hover:bg-red-500/10 transition-colors flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-[#0A0B0B]">
              <div className="space-y-2 p-3.5 rounded-lg bg-[#111313] border border-[#232526] text-xs font-mono">
                <div>
                  <span className="text-[#777] block text-[10px] uppercase">Authors</span>
                  <span className="text-white font-medium">{selectedPublication.authors}</span>
                </div>
                <div>
                  <span className="text-[#777] block text-[10px] uppercase">Venue / Proceedings</span>
                  <span className="text-[#C5C5C5] italic">{selectedPublication.journalConference}</span>
                </div>
                {selectedPublication.doi && (
                  <div>
                    <span className="text-[#777] block text-[10px] uppercase">Digital Object Identifier</span>
                    <a
                      href={selectedPublication.doi.startsWith('http') ? selectedPublication.doi : `https://doi.org/${selectedPublication.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:underline"
                    >
                      {selectedPublication.doi}
                    </a>
                  </div>
                )}
              </div>

              {selectedPublication.abstract && (
                <div>
                  <h5 className="text-xs font-mono text-[#D7FF00] uppercase tracking-wider mb-2 font-bold flex items-center gap-1.5">
                    <FileText size={14} />
                    <span>Publication Abstract</span>
                  </h5>
                  <p className="text-xs sm:text-sm text-[#CCCCCC] leading-relaxed bg-[#0F1111] p-4 rounded-lg border border-[#202324]">
                    {selectedPublication.abstract}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-[#080909] px-5 sm:px-6 py-3.5 border-t border-[#252828] flex items-center justify-between text-xs font-mono">
              <div className="flex items-center gap-2">
                {selectedPublication.pdfUrl && (
                  <a
                    href={selectedPublication.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#181B1C] hover:bg-[#D7FF00] text-[#E0E0E0] hover:text-black border border-[#303030] hover:border-[#D7FF00] transition-colors"
                  >
                    <FileDown size={13} />
                    <span>Download Paper PDF</span>
                  </a>
                )}
                {selectedPublication.paperUrl && (
                  <a
                    href={selectedPublication.paperUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#D7FF00] text-black font-bold hover:bg-[#cbf500] transition-colors"
                  >
                    <span>Read Paper ↗</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedPublication(null)}
                className="px-4 py-1.5 rounded bg-[#161818] border border-[#303030] text-xs font-mono text-white hover:border-[#D7FF00] hover:text-[#D7FF00] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
