'use client';

import { useState, useEffect } from 'react';
import {
  Award,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Eye,
  X,
  ZoomIn,
  ZoomOut,
  ArrowUpRight,
  Maximize2,
  ShieldCheck,
} from 'lucide-react';
import { certifications as initialCertifications } from '../data/certifications';

// Helper to resolve official organization logos dynamically
function getOrgLogo(cert: any): string | undefined {
  if (cert.orgLogo) return cert.orgLogo;
  if (cert.org_logo) return cert.org_logo;

  const org = (cert.organization || '').toLowerCase();
  if (org.includes('cyberbangla')) return '/images/cyberbangla_logo.png';
  if (org.includes('hackviser')) return '/images/hackviser_logo.svg';
  if (org.includes('cyberwarfare')) return '/images/cyberwarfare_logo.webp';
  if (org.includes('tryhackme')) return '/images/tryhackme_icon.png';
  return undefined;
}

export default function Certifications({
  certifications: customCerts,
}: {
  certifications?: any[];
} = {}) {
  const allCerts: any[] = customCerts || initialCertifications;
  const [viewMode, setViewMode] = useState<'featured' | 'all'>('featured');
  const [selectedCert, setSelectedCert] = useState<any | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  // Close lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedCert) {
        setSelectedCert(null);
        setIsZoomed(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedCert]);

  // Filter 4 featured certifications for default landing view
  const getFeatured4 = (items: any[]) => {
    const featured = items.filter((c) => Boolean(c.featured));
    if (featured.length >= 4) {
      return featured.slice(0, 4);
    }
    const nonFeatured = items.filter((c) => !Boolean(c.featured));
    return [...featured, ...nonFeatured].slice(0, 4);
  };

  const visibleCerts = viewMode === 'featured' ? getFeatured4(allCerts) : allCerts;

  return (
    <section
      id="certifications"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-6 lg:pb-4 bg-[#080909] relative flex flex-col justify-start scroll-mt-16"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-4 lg:mb-4">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                VERIFIED CREDENTIALS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white tracking-tight leading-tight">
              CERTIFICATIONS &amp; TRAINING
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium">
              Industry &amp; Practical Training in Offensive &amp; Defensive Cybersecurity.
            </p>
          </div>

          {/* Top-Right: Showing 4 of N + View More Button */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start md:self-end">
            <span className="text-xs font-mono text-[#8F9499]">
              Showing <span className="text-[#D7FF00] font-bold">{visibleCerts.length}</span> of{' '}
              <span className="text-white font-bold">{allCerts.length}</span> Certifications
            </span>

            {allCerts.length > 4 && (
              <button
                type="button"
                onClick={() => setViewMode(viewMode === 'featured' ? 'all' : 'featured')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#D7FF00] bg-[#D7FF00]/10 hover:bg-[#D7FF00] text-[#D7FF00] hover:text-black font-mono text-xs font-bold shadow-[0_0_12px_rgba(215,255,0,0.2)] hover:shadow-[0_0_20px_rgba(215,255,0,0.4)] transition-all duration-200 cursor-pointer"
              >
                <span>{viewMode === 'featured' ? 'View More Certifications' : '← Featured Certifications'}</span>
                <ArrowUpRight
                  size={13}
                  className={`transition-transform duration-200 ${viewMode === 'all' ? 'rotate-180' : ''}`}
                />
              </button>
            )}
          </div>
        </div>

        {/* Certifications Grid: 2 columns on Desktop, 1 on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 lg:gap-4 items-stretch">
          {visibleCerts.map((cert) => {
            const orgLogo = getOrgLogo(cert);
            const certImage = cert.imageUrl || cert.image_url;

            return (
              <div
                key={cert.id}
                className="relative bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/50 rounded-xl p-4 flex flex-col justify-between hover:shadow-[0_10px_30px_rgba(0,0,0,0.7),0_0_20px_rgba(215,255,0,0.1)] transition-all duration-300 group h-full"
              >
                {/* Subtle top neon lime hairline on hover */}
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D7FF00]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                {/* Main Content: Info on left, Larger Certificate Preview Thumbnail on right */}
                <div className="flex flex-col sm:flex-row gap-3.5 sm:gap-4 items-start justify-between flex-1">
                  
                  {/* Left Column: Organization, Title, Details, Description */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      {/* Top Row: Org Logo + Org Name + Verification Badge + Category */}
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          {/* Organization Logo Container */}
                          <div className="w-8 h-8 rounded-lg bg-[#0C0D0D] border border-[#282B2C] p-1 flex items-center justify-center flex-shrink-0 group-hover:border-[#D7FF00]/40 transition-colors overflow-hidden">
                            {orgLogo ? (
                              <img
                                src={orgLogo}
                                alt={`${cert.organization} Logo`}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              <Award size={15} className="text-[#D7FF00]" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-[#E0E0E0] group-hover:text-white transition-colors truncate">
                                {cert.organization}
                              </span>
                              <span title="Verified Organization" className="inline-flex items-center text-[#D7FF00] flex-shrink-0">
                                <CheckCircle2 size={12} className="fill-[#D7FF00]/15 text-[#D7FF00]" />
                              </span>
                            </div>
                            
                            <div className="flex items-center gap-2 text-[10px] font-mono text-[#777777] mt-0.5">
                              <span className="flex items-center gap-1">
                                <Calendar size={10} className="text-[#D7FF00]/70" />
                                {cert.issueDate || cert.issue_date}
                              </span>
                              {(cert.credentialId || cert.credential_id) && (
                                <span className="text-[#A5A5A5] border-l border-[#2B2E2E] pl-2 font-mono truncate">
                                  ID: {cert.credentialId || cert.credential_id}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Category Badge on top-right of text column */}
                        <span className="text-[9px] sm:text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#181B1C] text-[#C5C5C5] border border-[#2D3030] flex-shrink-0">
                          {cert.category}
                        </span>
                      </div>

                      {/* Certification Title Prominently Displayed */}
                      <h3 className="text-sm sm:text-[15px] font-extrabold text-white mt-1.5 group-hover:text-[#D7FF00] transition-colors leading-snug line-clamp-2">
                        {cert.name}
                      </h3>

                      {/* Short Description: 2 lines max */}
                      <p className="text-xs text-[#9CA3AF] mt-1 leading-relaxed line-clamp-2">
                        {cert.description}
                      </p>
                    </div>
                  </div>

                  {/* Right Column: Prominent Certificate Image Preview (~43% width) */}
                  <div className="w-full sm:w-[44%] lg:w-[43%] xl:w-[44%] flex-shrink-0 self-center">
                    {certImage ? (
                      <div
                        onClick={() => {
                          setSelectedCert(cert);
                          setIsZoomed(false);
                        }}
                        className="group/thumb relative aspect-[16/10] sm:h-32 lg:h-36 w-full rounded-lg overflow-hidden border border-[#2D3133] hover:border-[#D7FF00]/70 bg-[#0A0B0B] cursor-pointer shadow-md transition-all duration-300"
                        title="Click to view full certificate"
                      >
                        <img
                          src={certImage}
                          alt={`${cert.name} Certificate Preview`}
                          className="w-full h-full object-cover object-center filter brightness-[0.95] group-hover/thumb:brightness-105 group-hover/thumb:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = 'none';
                          }}
                        />
                        {/* Subtle bottom gradient */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                        {/* Expand/fullscreen icon in top-right corner */}
                        <div className="absolute top-1.5 right-1.5 p-1 rounded bg-[#080909]/85 backdrop-blur-sm border border-[#303030] text-[#A5A5A5] group-hover/thumb:text-[#D7FF00] group-hover/thumb:border-[#D7FF00]/60 shadow transition-colors">
                          <Maximize2 size={11} />
                        </div>

                        {/* Hover badge */}
                        <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[9px] font-mono text-[#D7FF00] opacity-0 group-hover/thumb:opacity-100 transition-opacity">
                          <span>PREVIEW</span>
                          <ExternalLink size={9} />
                        </div>
                      </div>
                    ) : (
                      <div
                        onClick={() => {
                          setSelectedCert(cert);
                          setIsZoomed(false);
                        }}
                        className="group/thumb relative aspect-[16/10] sm:h-32 lg:h-36 w-full rounded-lg overflow-hidden border border-dashed border-[#282B2C] hover:border-[#D7FF00]/50 bg-[#0A0B0B]/80 flex flex-col items-center justify-center p-2 text-center cursor-pointer transition-all"
                        title="Official Credential Record"
                      >
                        <Award size={22} className="text-[#555] group-hover/thumb:text-[#D7FF00] transition-colors mb-1" />
                        <span className="text-[9px] font-mono text-[#777] uppercase tracking-wider group-hover/thumb:text-white transition-colors">
                          Credential Doc
                        </span>
                        <span className="text-[8px] font-mono text-[#D7FF00]/60 mt-0.5">Verified</span>
                      </div>
                    )}
                  </div>

                </div>

                {/* Card Action & Verification Footer */}
                <div className="mt-2.5 pt-2.5 border-t border-[#1E2223] flex items-center justify-between gap-2 text-xs">
                  {/* Verified Credential Status */}
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 size={13} className="text-emerald-400" />
                    <span>Verified Credential</span>
                  </span>

                  {/* Actions: View Certificate & External Credential */}
                  <div className="flex items-center gap-2">
                    {/* View Certificate Button */}
                    {certImage ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCert(cert);
                          setIsZoomed(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#D7FF00]/10 hover:bg-[#D7FF00] text-[#D7FF00] hover:text-black border border-[#D7FF00]/30 text-[11px] font-mono font-semibold transition-all cursor-pointer"
                        title="View Certificate Document"
                      >
                        <Eye size={12} />
                        <span>View Certificate</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCert(cert);
                          setIsZoomed(false);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#181B1C] hover:bg-[#202425] text-[#A5A5A5] hover:text-white border border-[#2D3030] text-[11px] font-mono transition-all cursor-pointer"
                        title="View Credential Info"
                      >
                        <Eye size={12} />
                        <span>Details</span>
                      </button>
                    )}

                    {/* External Verification Link */}
                    {(cert.credentialUrl || cert.credential_url) ? (
                      <a
                        href={cert.credentialUrl || cert.credential_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-mono text-[#A5A5A5] hover:text-[#D7FF00] transition-colors p-1"
                        title="Open external credential page"
                      >
                        <span className="hidden sm:inline">Verify</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : null}
                  </div>
                </div>

              </div>
            );
          })}
        </div>

        {/* Return Button at Bottom when expanded in 'all' view mode */}
        {viewMode === 'all' && (
          <div className="flex justify-center mt-8">
            <button
              type="button"
              onClick={() => {
                setViewMode('featured');
                document.getElementById('certifications')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#303030] hover:border-[#D7FF00] bg-[#111313] hover:bg-[#161818] text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] transition-all cursor-pointer shadow-md"
            >
              <span>Back to Top 4 Featured Certifications ↑</span>
            </button>
          </div>
        )}

      </div>

      {/* ================= CERTIFICATE LIGHTBOX MODAL ================= */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => {
            setSelectedCert(null);
            setIsZoomed(false);
          }}
        >
          <div
            className="bg-[#0E1010] border border-[#2D3133] rounded-xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-[0_0_50px_rgba(0,0,0,0.9),0_0_20px_rgba(215,255,0,0.15)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Terminal Header */}
            <div className="bg-[#080909] px-4 sm:px-6 py-3.5 border-b border-[#252828] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {/* Org Logo in Header */}
                <div className="w-8 h-8 rounded-lg bg-[#0C0D0D] border border-[#282B2C] p-1 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {getOrgLogo(selectedCert) ? (
                    <img
                      src={getOrgLogo(selectedCert)}
                      alt={`${selectedCert.organization} Logo`}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Award size={16} className="text-[#D7FF00]" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-extrabold text-white text-xs sm:text-sm truncate">
                      {selectedCert.name}
                    </h4>
                    <CheckCircle2 size={13} className="fill-[#D7FF00]/15 text-[#D7FF00] flex-shrink-0" />
                  </div>
                  <p className="text-[10px] sm:text-[11px] font-mono text-[#A5A5A5] mt-0.5 truncate">
                    {selectedCert.organization} • {selectedCert.issueDate || selectedCert.issue_date}
                    {(selectedCert.credentialId || selectedCert.credential_id) && (
                      <span className="text-[#777] ml-2">ID: {selectedCert.credentialId || selectedCert.credential_id}</span>
                    )}
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {(selectedCert.imageUrl || selectedCert.image_url) && (
                  <button
                    type="button"
                    onClick={() => setIsZoomed(!isZoomed)}
                    className="p-1.5 rounded-lg bg-[#161818] border border-[#303030] text-[#A5A5A5] hover:text-[#D7FF00] hover:border-[#D7FF00] transition-colors"
                    title={isZoomed ? 'Zoom Out' : 'Zoom In'}
                  >
                    {isZoomed ? <ZoomOut size={15} /> : <ZoomIn size={15} />}
                  </button>
                )}

                {(selectedCert.credentialUrl || selectedCert.credential_url) && (
                  <a
                    href={selectedCert.credentialUrl || selectedCert.credential_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-[#161818] border border-[#303030] text-[#A5A5A5] hover:text-[#D7FF00] hover:border-[#D7FF00] transition-colors"
                    title="Open External Verification"
                  >
                    <ExternalLink size={15} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setSelectedCert(null);
                    setIsZoomed(false);
                  }}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg bg-[#161818] border border-[#303030] text-[#A5A5A5] hover:text-white hover:border-red-500/50 hover:bg-red-500/10 transition-colors"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* Modal Certificate Document Preview Area */}
            <div className="flex-1 overflow-auto p-4 sm:p-6 flex items-center justify-center bg-[#070808]">
              {(selectedCert.imageUrl || selectedCert.image_url) ? (
                <div className={`transition-all duration-200 ${isZoomed ? 'overflow-auto cursor-zoom-out' : 'cursor-zoom-in'}`}>
                  <img
                    src={selectedCert.imageUrl || selectedCert.image_url}
                    alt={`${selectedCert.name} Certificate`}
                    onClick={() => setIsZoomed(!isZoomed)}
                    className={`rounded-lg shadow-2xl border border-[#222] transition-transform duration-200 ${
                      isZoomed
                        ? 'max-w-none w-[140%] sm:w-[130%]'
                        : 'max-h-[68vh] w-auto max-w-full object-contain'
                    }`}
                  />
                </div>
              ) : (
                <div className="text-center py-12 px-4 max-w-md">
                  <div className="w-16 h-16 rounded-2xl bg-[#111313] border border-[#262828] mx-auto flex items-center justify-center mb-4 text-[#D7FF00] shadow-[0_0_20px_rgba(215,255,0,0.1)]">
                    <ShieldCheck size={32} />
                  </div>
                  <h3 className="text-base font-bold text-white mb-1.5">Official Verified Credential</h3>
                  <p className="text-xs text-[#888888] leading-relaxed mb-4">
                    {selectedCert.description || 'This certification was verified directly with the issuing authority.'}
                  </p>
                  {(selectedCert.credentialUrl || selectedCert.credential_url) && (
                    <a
                      href={selectedCert.credentialUrl || selectedCert.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D7FF00] text-black text-xs font-mono font-bold hover:bg-[#cbf500] transition-colors"
                    >
                      <span>Verify on Issuing Platform</span>
                      <ExternalLink size={13} />
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="bg-[#080909] px-4 sm:px-6 py-3 border-t border-[#252828] flex items-center justify-between text-xs font-mono text-[#777]">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 size={12} />
                <span>Digitally Verified Credential Document</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCert(null);
                  setIsZoomed(false);
                }}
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
