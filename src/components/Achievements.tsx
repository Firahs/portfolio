'use client';

import { useState } from 'react';
import {
  Trophy,
  Calendar,
  ExternalLink,
  ChevronDown,
  Maximize2,
  X,
  Award,
  Flag,
  ShieldCheck,
  Medal,
} from 'lucide-react';
import { achievements as fallbackAchievements, type Achievement } from '../data/achievements';

export default function Achievements({ achievements: customAchs }: { achievements?: any[] } = {}) {
  const allAchievements: Achievement[] = (customAchs && customAchs.length > 0)
    ? customAchs
    : fallbackAchievements;

  const [isExpanded, setIsExpanded] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string; org: string; date?: string } | null>(null);

  // Initially show only 3 cards
  const displayedAchievements = isExpanded ? allAchievements : allAchievements.slice(0, 3);
  const hasMore = allAchievements.length > 3;

  const getRankIcon = (badge?: string) => {
    const text = (badge || '').toLowerCase();
    if (text.includes('1st') || text.includes('winner') || text.includes('champion')) {
      return <Trophy size={14} className="text-[#D7FF00]" />;
    }
    if (text.includes('top') || text.includes('%')) {
      return <Medal size={14} className="text-[#D7FF00]" />;
    }
    if (text.includes('place') || text.includes('finalist')) {
      return <Flag size={14} className="text-[#D7FF00]" />;
    }
    return <Award size={14} className="text-[#D7FF00]" />;
  };

  return (
    <section
      id="achievements"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-10 lg:pb-8 bg-[#080909] relative flex flex-col justify-start scroll-mt-16"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Section Header & View More Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10 pb-4 border-b border-[#303030]/60">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)] rounded-[1px]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                COMPETITIVE &amp; RECOGNITION
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              ACHIEVEMENTS
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-1 font-medium">
              Competition Results, Awards &amp; Professional Recognition.
            </p>
          </div>

          {/* View More / Show Less Button (top-right area) */}
          {hasMore && (
            <div className="flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsExpanded(!isExpanded)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#111313] border border-[#303030] hover:border-[#D7FF00] text-xs font-mono font-bold text-white hover:text-[#D7FF00] hover:shadow-[0_0_14px_rgba(215,255,0,0.2)] transition-all duration-200 cursor-pointer"
                aria-expanded={isExpanded}
              >
                <span>
                  {isExpanded
                    ? 'Show Less'
                    : `View More Achievements (${allAchievements.length})`}
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          )}
        </div>

        {/* Achievement Cards Grid (3 Columns on Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {displayedAchievements.map((item) => {
            const orgLogo = item.org_logo || (item as any).orgLogo;
            const itemImage = item.image_url || (item as any).imageUrl;
            const certUrl = item.certificate_url || (item as any).certificateUrl;
            const rankBadge = item.badge || item.category;

            return (
              <div
                key={item.id}
                className="bg-[#111313] border border-[#303030] rounded-xl p-5 flex flex-col justify-between hover:border-[#D7FF00]/50 hover:shadow-[0_0_24px_rgba(215,255,0,0.08)] transition-all duration-300 group"
              >
                {/* Top Section */}
                <div>
                  {/* Card Header: Org Logo + Rank Badge */}
                  <div className="flex items-center justify-between gap-3 mb-3">
                    {/* Organization Logo */}
                    <div className="w-10 h-10 rounded-lg bg-[#080909] border border-[#303030] flex items-center justify-center flex-shrink-0 group-hover:border-[#D7FF00]/40 transition-colors overflow-hidden p-1.5">
                      {orgLogo ? (
                        <img
                          src={orgLogo}
                          alt={`${item.organization} logo`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="text-[#D7FF00]">
                          {getRankIcon(rankBadge)}
                        </div>
                      )}
                    </div>

                    {/* Position / Rank Badge */}
                    {rankBadge && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded bg-[#D7FF00]/10 text-[#D7FF00] border border-[#D7FF00]/30 shadow-[0_0_8px_rgba(215,255,0,0.1)]">
                        {getRankIcon(rankBadge)}
                        <span>{rankBadge}</span>
                      </span>
                    )}
                  </div>

                  {/* Organization / Competition Name */}
                  <div className="text-xs font-mono font-semibold text-[#A5A5A5] uppercase tracking-wider line-clamp-1">
                    {item.organization}
                  </div>

                  {/* Achievement Title */}
                  <h3 className="text-base sm:text-lg font-extrabold text-white group-hover:text-[#D7FF00] transition-colors leading-snug mt-1 line-clamp-2">
                    {item.title}
                  </h3>

                  {/* Date */}
                  <div className="flex items-center gap-1.5 text-xs font-mono text-[#777777] mt-1.5">
                    <Calendar size={12} className="text-[#A5A5A5]" />
                    <span>{item.date}</span>
                    {item.role && (
                      <>
                        <span className="text-[#404040]">•</span>
                        <span className="text-[#A5A5A5] line-clamp-1">{item.role}</span>
                      </>
                    )}
                  </div>

                  {/* Short Description */}
                  <p className="text-xs sm:text-sm text-[#C5C5C5] mt-3 leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                </div>

                {/* Bottom Section: Image Preview Container & Certificate Link */}
                <div className="mt-4 pt-3 border-t border-[#303030]/60 space-y-3">
                  
                  {/* Fixed Image Container (~100-120px) with Gradient Fade */}
                  <div
                    onClick={() => {
                      if (itemImage) {
                        setPreviewImage({
                          src: itemImage,
                          title: item.title,
                          org: item.organization,
                          date: item.date,
                        });
                      }
                    }}
                    className={`h-[110px] w-full rounded-lg overflow-hidden relative border border-[#303030]/80 bg-[#080909] transition-all duration-300 ${
                      itemImage ? 'cursor-pointer group/img hover:border-[#D7FF00]/60' : 'cursor-default'
                    }`}
                    title={itemImage ? 'Click to preview full certificate / image' : undefined}
                  >
                    {itemImage ? (
                      <>
                        <img
                          src={itemImage}
                          alt={item.title}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover/img:scale-105"
                        />
                        {/* Subtle gradient fade at bottom */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-transparent to-transparent pointer-events-none" />
                        
                        {/* Expand indicator button on hover */}
                        <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-sm border border-[#303030] group-hover/img:border-[#D7FF00] p-1.5 rounded text-white group-hover/img:text-[#D7FF00] opacity-80 group-hover/img:opacity-100 transition-all">
                          <Maximize2 size={12} />
                        </div>
                      </>
                    ) : (
                      /* Clean fallback design when no image is uploaded */
                      <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-[#0d0e0e] relative overflow-hidden select-none">
                        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#D7FF00_1px,transparent_1px)] [background-size:12px_12px]" />
                        <ShieldCheck size={22} className="text-[#777777] mb-1 group-hover:text-[#D7FF00]/70 transition-colors" />
                        <span className="text-[11px] font-mono text-[#888888] font-medium tracking-wide">
                          Verified Milestone Record
                        </span>
                        <span className="text-[10px] font-mono text-[#555555]">
                          Competitive Cyber Event
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Certificate / Evidence Link (if provided) */}
                  {certUrl ? (
                    <a
                      href={certUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#D7FF00] hover:underline pt-1 group/link"
                    >
                      <span>View Certificate / Evidence</span>
                      <ExternalLink
                        size={12}
                        className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"
                      />
                    </a>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#666666] pt-1">
                      <span>Official Placement</span>
                      <span className="text-[#A5A5A5]">Verified ✓</span>
                    </div>
                  )}

                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 sm:p-6 animate-fadeIn"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-[#111313] border border-[#303030] rounded-2xl max-w-3xl w-full overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#303030] bg-[#0c0d0d]">
              <div>
                <h4 className="text-sm font-bold text-white font-mono">{previewImage.title}</h4>
                <div className="text-xs text-[#A5A5A5] font-mono">
                  {previewImage.org} {previewImage.date ? `• ${previewImage.date}` : ''}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1.5 text-[#A5A5A5] hover:text-[#D7FF00] hover:bg-[#1a1c1c] rounded-lg transition-colors cursor-pointer"
                aria-label="Close image preview"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Large Image */}
            <div className="p-4 sm:p-6 flex items-center justify-center bg-[#080909] max-h-[75vh] overflow-auto">
              <img
                src={previewImage.src}
                alt={previewImage.title}
                className="max-w-full max-h-[70vh] object-contain rounded-lg border border-[#252525]"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
