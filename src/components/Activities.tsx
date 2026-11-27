'use client';

import { useState } from 'react';
import {
  Users,
  Calendar,
  ArrowUpRight,
  ChevronDown,
  Maximize2,
  X,
  Award,
  Shield,
  Sparkles,
} from 'lucide-react';
import { activities as fallbackActivities, type Activity } from '../data/activities';

export default function Activities({ activities: customActs }: { activities?: any[] } = {}) {
  const allActivities: Activity[] = (customActs && customActs.length > 0)
    ? customActs
    : fallbackActivities;

  const [isExpanded, setIsExpanded] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string; title: string; org: string; duration?: string } | null>(null);

  // Initially display 3 cards
  const displayedActivities = isExpanded ? allActivities : allActivities.slice(0, 3);
  const hasMore = allActivities.length > 3;

  return (
    <section
      id="activities"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-10 lg:pb-8 bg-[#080909] relative flex flex-col justify-start scroll-mt-16 border-t border-[#1a1c1c]"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Section Header & View More Button */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10 pb-4 border-b border-[#303030]/60">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)] rounded-[1px]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                LEADERSHIP &amp; COMMUNITY ENGAGEMENT
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              ACTIVITIES &amp; LEADERSHIP
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-1 font-medium">
              Organizational Roles, Community Contributions &amp; Leadership Experiences.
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
                    : `View More Activities (${allActivities.length})`}
                </span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                />
              </button>
            </div>
          )}
        </div>

        {/* Activity Cards Grid (3 Columns on Desktop) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6">
          {displayedActivities.map((act) => {
            const orgLogo = act.org_logo || (act as any).orgLogo;
            const actImage = act.image_url || (act as any).imageUrl;
            const websiteUrl = act.website_url || (act as any).websiteUrl;
            const roleBadge = act.role || act.badge;

            return (
              <div
                key={act.id}
                className="bg-[#111313] border border-[#303030] rounded-xl p-5 flex flex-col justify-between hover:border-[#D7FF00]/50 hover:shadow-[0_0_24px_rgba(215,255,0,0.08)] transition-all duration-300 group"
              >
                {/* Top Section */}
                <div>
                  {/* Card Header: Org Logo + Role Badge */}
                  <div className="flex items-center justify-between gap-3 mb-3">
                    {/* Organization Logo */}
                    <div className="w-10 h-10 rounded-lg bg-[#080909] border border-[#303030] flex items-center justify-center flex-shrink-0 group-hover:border-[#D7FF00]/40 transition-colors overflow-hidden p-1.5">
                      {orgLogo ? (
                        <img
                          src={orgLogo}
                          alt={`${act.organization} logo`}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Users size={16} className="text-[#D7FF00]" />
                      )}
                    </div>

                    {/* Role / Position Distinctive Badge */}
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-[#D7FF00]/10 text-[#D7FF00] border border-[#D7FF00]/30 shadow-[0_0_8px_rgba(215,255,0,0.1)] line-clamp-1 max-w-[200px]">
                      <Award size={13} className="text-[#D7FF00] flex-shrink-0" />
                      <span className="truncate">{roleBadge}</span>
                    </span>
                  </div>

                  {/* Organization Name */}
                  <div className="text-xs font-mono font-semibold text-[#A5A5A5] uppercase tracking-wider line-clamp-1">
                    {act.organization}
                  </div>

                  {/* Activity Title */}
                  <h3 className="text-base sm:text-lg font-extrabold text-white group-hover:text-[#D7FF00] transition-colors leading-snug mt-1 line-clamp-2">
                    {act.title}
                  </h3>

                  {/* Duration */}
                  <div className="flex items-center gap-1.5 text-xs font-mono text-[#777777] mt-1.5">
                    <Calendar size={12} className="text-[#A5A5A5]" />
                    <span>{act.duration}</span>
                    {act.badge && act.badge !== act.role && (
                      <>
                        <span className="text-[#404040]">•</span>
                        <span className="text-[#A5A5A5]">{act.badge}</span>
                      </>
                    )}
                  </div>

                  {/* Short Description */}
                  <p className="text-xs sm:text-sm text-[#C5C5C5] mt-3 leading-relaxed line-clamp-3">
                    {act.description}
                  </p>
                </div>

                {/* Bottom Section: Optional Image Preview Container & Organization Website Link */}
                <div className="mt-4 pt-3 border-t border-[#303030]/60 space-y-3">
                  
                  {/* Fixed Image Container (~100-120px) with Subtle Gradient Fade */}
                  <div
                    onClick={() => {
                      if (actImage) {
                        setPreviewImage({
                          src: actImage,
                          title: act.title,
                          org: act.organization,
                          duration: act.duration,
                        });
                      }
                    }}
                    className={`h-[110px] w-full rounded-lg overflow-hidden relative border border-[#303030]/80 bg-[#080909] transition-all duration-300 ${
                      actImage ? 'cursor-pointer group/img hover:border-[#D7FF00]/60' : 'cursor-default'
                    }`}
                    title={actImage ? 'Click to preview activity image' : undefined}
                  >
                    {actImage ? (
                      <>
                        <img
                          src={actImage}
                          alt={act.title}
                          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover/img:scale-105"
                        />
                        {/* Gradient fade at bottom */}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-transparent to-transparent pointer-events-none" />
                        
                        {/* Expand indicator */}
                        <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-sm border border-[#303030] group-hover/img:border-[#D7FF00] p-1.5 rounded text-white group-hover/img:text-[#D7FF00] opacity-80 group-hover/img:opacity-100 transition-all">
                          <Maximize2 size={12} />
                        </div>
                      </>
                    ) : (
                      /* Clean fallback design when no image is uploaded */
                      <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-[#0d0e0e] relative overflow-hidden select-none">
                        <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#D7FF00_1px,transparent_1px)] [background-size:12px_12px]" />
                        <Sparkles size={20} className="text-[#777777] mb-1 group-hover:text-[#D7FF00]/70 transition-colors" />
                        <span className="text-[11px] font-mono text-[#888888] font-medium tracking-wide">
                          Active Leadership Engagement
                        </span>
                        <span className="text-[10px] font-mono text-[#555555]">
                          Community &amp; Organizational Role
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Optional Organization Website or Related Link */}
                  {websiteUrl ? (
                    <a
                      href={websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#D7FF00] hover:underline pt-1 group/link"
                    >
                      <span>Visit Organization</span>
                      <ArrowUpRight
                        size={13}
                        className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform"
                      />
                    </a>
                  ) : (
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#666666] pt-1">
                      <span>Leadership Track</span>
                      <span className="text-[#A5A5A5]">Active Role ✓</span>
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
                  {previewImage.org} {previewImage.duration ? `• ${previewImage.duration}` : ''}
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
