'use client';

import { GraduationCap, Calendar, BookOpen, Award, ExternalLink } from 'lucide-react';
import { education } from '../data/education';

// Metadata helper for institutions to resolve logos & verified website links
function getInstitutionMeta(item: any) {
  const id = (item?.id || '').toLowerCase();
  const inst = (item?.institution || '').toLowerCase();

  if (id.includes('bsc') || id.includes('cse') || inst.includes('islamic university')) {
    return {
      logo: item.logo || '/images/varsity_logo.png',
      website: item.website || 'https://www.iu.ac.bd/',
    };
  }
  if (id.includes('hsc') || inst.includes('azimuddin') || inst.includes('college')) {
    return {
      logo: item.logo || '/images/collage_logo_hsc.png',
      website: item.website || 'https://kacgazipur.edu.bd/',
    };
  }
  if (id.includes('ssc') || inst.includes('kurchai') || inst.includes('school')) {
    return {
      logo: item.logo || '/images/ssc_logo.png',
      website: item.website || undefined,
    };
  }
  return {
    logo: item.logo || undefined,
    website: item.website || undefined,
  };
}

export default function Education({ education: customEdu }: { education?: any[] } = {}) {
  const allEdu = customEdu || education;
  const primaryEdu = allEdu[0] || education[0];
  const secondaryEdu = allEdu.slice(1);
  const primaryMeta = getInstitutionMeta(primaryEdu);

  return (
    <section
      id="education"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-10 lg:pb-8 bg-[#101111] relative border-t border-[#303030] flex flex-col justify-start scroll-mt-16 overflow-x-hidden"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">
        
        {/* Section Header */}
        <div className="mb-3 lg:mb-5">
          <div className="flex items-center gap-2.5 mb-1">
            <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
            <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
              ACADEMIC BACKGROUND
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            EDUCATION
          </h2>
          <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium">
            Foundations in Computer Science, Systems Engineering &amp; Applied Security.
          </p>
        </div>

        {/* Responsive Dual Column Layout on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 xl:gap-6 items-stretch">
          
          {/* Primary Featured Degree — B.Sc. CSE (7 Cols) */}
          {primaryEdu && (
            <div className="lg:col-span-7 bg-[#111313] border border-[#303030] rounded-lg p-4 sm:p-5 xl:p-6 hover:border-[#D7FF00]/50 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-3">
                  <div className="flex items-start gap-3">
                    {/* Official Islamic University Logo */}
                    {primaryMeta.logo && (
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-[#080909] border border-[#282B2C] p-1.5 flex items-center justify-center flex-shrink-0 shadow-sm overflow-hidden">
                        <img
                          src={primaryMeta.logo}
                          alt={`${primaryEdu.institution} Logo`}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            const parent = (e.target as HTMLElement).parentElement;
                            if (parent) parent.style.display = 'none';
                          }}
                        />
                      </div>
                    )}

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <GraduationCap size={18} className="text-[#D7FF00]" />
                        <h3 className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                          {primaryEdu.degree}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-0.5">
                        {primaryMeta.website ? (
                          <a
                            href={primaryMeta.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#E0E0E0] hover:text-[#D7FF00] font-semibold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-colors group"
                            title="Visit Official Islamic University Website"
                          >
                            <span>{primaryEdu.institution}</span>
                            <ExternalLink size={12} className="text-[#A5A5A5] group-hover:text-[#D7FF00] transition-colors" />
                          </a>
                        ) : (
                          <p className="text-[#E0E0E0] font-semibold text-xs sm:text-sm">
                            {primaryEdu.institution}
                          </p>
                        )}

                        {primaryMeta.website && (
                          <a
                            href={primaryMeta.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-mono text-[#D7FF00] bg-[#D7FF00]/10 hover:bg-[#D7FF00]/20 border border-[#D7FF00]/30 px-2 py-0.5 rounded transition-colors"
                          >
                            <span>Official Website</span>
                            <ExternalLink size={10} />
                          </a>
                        )}
                      </div>

                      <p className="text-[11px] sm:text-xs text-[#A5A5A5] font-mono mt-0.5">
                        {primaryEdu.department}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap sm:flex-col sm:items-end gap-1 flex-shrink-0">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-[#D7FF00]/15 text-[#D7FF00] border border-[#D7FF00]/40">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00] animate-pulse" />
                      {primaryEdu.status}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] font-mono text-[#777777]">
                      <Calendar size={11} />
                      {primaryEdu.duration}
                    </span>
                  </div>
                </div>

                {primaryEdu.cgpa && (
                  <div className="inline-flex items-center gap-2 bg-[#080909] border border-[#303030] px-2.5 py-1 rounded text-xs">
                    <Award size={14} className="text-[#D7FF00]" />
                    <span className="text-[#A5A5A5]">Academic Standing:</span>
                    <span className="text-white font-bold font-mono">{primaryEdu.cgpa}</span>
                  </div>
                )}

                {primaryEdu.description && (
                  <p className="text-xs text-[#A5A5A5] mt-2.5 leading-relaxed">
                    {primaryEdu.description}
                  </p>
                )}
              </div>

              {/* Key Coursework & Technical Competencies preserved */}
              {primaryEdu.coursework && primaryEdu.coursework.length > 0 && (
                <div className="mt-3.5 pt-3 border-t border-[#303030]/80">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#D7FF00] uppercase tracking-wider mb-2">
                    <BookOpen size={12} />
                    <span>Key Coursework &amp; Technical Competencies</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {primaryEdu.coursework.map((course: string) => (
                      <span
                        key={course}
                        className="bg-[#080909] border border-[#303030] rounded text-[11px] text-[#C5C5C5] px-2.5 py-0.5 font-mono hover:border-[#D7FF00]/40 transition-colors"
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Secondary Degrees — HSC & SSC (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col gap-4 justify-between">
            {secondaryEdu.map((item) => {
              const meta = getInstitutionMeta(item);
              return (
                <div
                  key={item.id}
                  className="bg-[#111313] border border-[#303030] rounded-lg p-4 sm:p-5 hover:border-[#D7FF00]/50 transition-all duration-300 flex-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2.5 mb-2">
                      <div className="flex items-start gap-2.5">
                        {/* Logo Container */}
                        {meta.logo && (
                          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg bg-[#080909] border border-[#282B2C] p-1 flex items-center justify-center flex-shrink-0 shadow-sm mt-0.5 overflow-hidden">
                            <img
                              src={meta.logo}
                              alt={`${item.institution} Logo`}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                const parent = (e.target as HTMLElement).parentElement;
                                if (parent) parent.style.display = 'none';
                              }}
                            />
                          </div>
                        )}

                        <div>
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <GraduationCap size={16} className="text-[#D7FF00]" />
                            <h3 className="text-sm sm:text-base font-extrabold text-white">
                              {item.degree}
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                            {meta.website ? (
                              <a
                                href={meta.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#E0E0E0] hover:text-[#D7FF00] font-semibold text-xs inline-flex items-center gap-1 transition-colors group"
                                title={`Visit Official ${item.institution} Website`}
                              >
                                <span>{item.institution}</span>
                                <ExternalLink size={11} className="text-[#A5A5A5] group-hover:text-[#D7FF00] transition-colors" />
                              </a>
                            ) : (
                              <p className="text-[#E0E0E0] font-semibold text-xs">
                                {item.institution}
                              </p>
                            )}

                            {meta.website && (
                              <a
                                href={meta.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] font-mono text-[#D7FF00] hover:underline transition-colors"
                              >
                                <span>Official Website</span>
                                <ExternalLink size={9} />
                              </a>
                            )}
                          </div>

                          <p className="text-[11px] text-[#A5A5A5] font-mono mt-0.5">
                            {item.department}
                          </p>
                        </div>
                      </div>

                      <span className="inline-flex items-center text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#1e2020] text-[#A5A5A5] border border-[#303030] flex-shrink-0">
                        {item.status}
                      </span>
                    </div>

                    {item.cgpa && (
                      <div className="inline-flex items-center gap-1.5 bg-[#080909] border border-[#303030] px-2 py-0.5 rounded text-[11px] mt-2">
                        <Award size={13} className="text-[#D7FF00]" />
                        <span className="text-[#A5A5A5]">Result:</span>
                        <span className="text-white font-bold font-mono">{item.cgpa}</span>
                      </div>
                    )}
                  </div>

                  {/* NOTE: Focus Subjects section is removed for HSC and SSC as per requirement #1 */}
                </div>
              );
            })}
          </div>

        </div>

      </div>
    </section>
  );
}
