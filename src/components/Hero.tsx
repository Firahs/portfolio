'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Download } from 'lucide-react';
import TerminalCard from './TerminalCard';
import Stats from './Stats';

interface HeroProps {
  profile?: any;
  stats?: any[];
}

function HeroScrambleName({
  firstName,
  middleName,
  lastName,
}: {
  firstName: string;
  middleName: string;
  lastName: string;
}) {
  const [displayFirst, setDisplayFirst] = useState(firstName);
  const [displayMiddle, setDisplayMiddle] = useState(middleName);
  const [displayLast, setDisplayLast] = useState(lastName);
  const isScramblingRef = useRef(false);
  const animFrameRef = useRef<number | null>(null);

  const triggerScramble = () => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayFirst(firstName);
      setDisplayMiddle(middleName);
      setDisplayLast(lastName);
      return;
    }

    if (isScramblingRef.current) return;
    isScramblingRef.current = true;

    const hexChars = '0123456789ABCDEF#@$*&!';
    const startTime = performance.now();
    const duration = 500; // ~500ms crisp animation

    const update = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Resolve firstName
      const firstThreshold = Math.floor(progress * (firstName.length + 1));
      const nextFirst = firstName
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '.') return ch;
          if (idx < firstThreshold) return firstName[idx];
          return hexChars[Math.floor(Math.random() * hexChars.length)];
        })
        .join('');

      // Resolve middleName
      const midThreshold = Math.floor(progress * (middleName.length + 1));
      const nextMid = middleName
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ch;
          if (idx < midThreshold) return middleName[idx];
          return hexChars[Math.floor(Math.random() * hexChars.length)];
        })
        .join('');

      // Resolve lastName
      const lastThreshold = Math.floor(progress * (lastName.length + 1));
      const nextLast = lastName
        .split('')
        .map((ch, idx) => {
          if (ch === ' ') return ch;
          if (idx < lastThreshold) return lastName[idx];
          return hexChars[Math.floor(Math.random() * hexChars.length)];
        })
        .join('');

      setDisplayFirst(nextFirst);
      setDisplayMiddle(nextMid);
      setDisplayLast(nextLast);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(update);
      } else {
        setDisplayFirst(firstName);
        setDisplayMiddle(middleName);
        setDisplayLast(lastName);
        isScramblingRef.current = false;
      }
    };

    animFrameRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    // Initial page load decode animation with brief delay
    const timer = setTimeout(() => {
      triggerScramble();
    }, 120);

    return () => {
      clearTimeout(timer);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [firstName, middleName, lastName]);

  return (
    <h1
      onMouseEnter={triggerScramble}
      className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-[66px] xl:text-[78px] font-extrabold tracking-tight leading-[0.96] select-none cursor-pointer group"
      title={`${firstName} ${middleName} ${lastName}`}
    >
      <span className="text-white block">
        <span suppressHydrationWarning>{displayFirst}</span>{' '}
        <span
          className="text-[#D7FF00] drop-shadow-[0_0_24px_rgba(215,255,0,0.35)] transition-all duration-300"
          suppressHydrationWarning
        >
          {displayMiddle}
        </span>
      </span>
      <span className="text-white block mt-1" suppressHydrationWarning>
        {displayLast}
      </span>
    </h1>
  );
}

export default function Hero({ profile, stats }: HeroProps = {}) {
  const eyebrow = profile?.eyebrow || 'CYBERSECURITY RESEARCHER';
  const firstName = profile?.firstName || 'MD.';
  const middleName = profile?.middleName || 'SHORIF';
  const lastName = profile?.lastName || 'MIA';
  const title = profile?.title || 'VAPT Enthusiast | Security Researcher | CSE Student';
  const tagline = profile?.tagline || 'Exploring security, breaking things ethically, and building tools that make a difference.';
  const cvUrl = profile?.cvUrl || '/cv/Shorif_Mia_CV.pdf';
  const portrait = profile?.portrait || '/images/portrait.png';
  const focusAreas: string[] =
    profile?.focusAreas && profile.focusAreas.length > 0
      ? profile.focusAreas
      : ['VAPT', 'WEB SECURITY', 'DFIR', 'BUG BOUNTY', 'RESEARCH', 'CTF'];

  // Typewriter effect for eyebrow text: "CYBERSECURITY RESEARCHER"
  const fullEyebrow = eyebrow;
  const [displayedEyebrow, setDisplayedEyebrow] = useState('');
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  // Background spotlight and multi-layer parallax state
  const heroRef = useRef<HTMLElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHeroHovered, setIsHeroHovered] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Magnetic CTA pull state for View Projects
  const [magneticOffset, setMagneticOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    // Accessibility: immediately display full text if user prefers reduced motion
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedEyebrow(fullEyebrow);
      setIsTypingComplete(true);
      return;
    }

    let i = 0;
    const speed = 46; // ~46ms per character (~1.1s total)
    const timer = setInterval(() => {
      i++;
      setDisplayedEyebrow(fullEyebrow.slice(0, i));
      if (i >= fullEyebrow.length) {
        clearInterval(timer);
        setIsTypingComplete(true);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [fullEyebrow]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y });
    if (!isHeroHovered) setIsHeroHovered(true);

    // Parallax only on hover-capable pointer devices and without reduced motion
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const normX = (x / rect.width) * 2 - 1; // -1 to 1
      const normY = (y / rect.height) * 2 - 1; // -1 to 1
      setParallax({ x: normX, y: normY });
    }
  };

  const handleHeroMouseLeave = () => {
    setIsHeroHovered(false);
    setParallax({ x: 0, y: 0 });
  };

  const handleMagneticMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    // Subtle magnetic pull of ~5px
    setMagneticOffset({ x: relX * 10, y: relY * 10 });
  };

  const handleMagneticLeave = () => {
    setMagneticOffset({ x: 0, y: 0 });
  };

  const scrollToProjects = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '#projects');
    }
    const projectsEl = document.getElementById('projects');
    if (projectsEl) {
      const navbarHeight = 64;
      const elementPosition = projectsEl.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({
        top: Math.max(0, elementPosition - navbarHeight),
        behavior: 'smooth',
      });
    }
  };

  return (
    <section
      ref={heroRef}
      id="home"
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative min-h-[100dvh] lg:h-screen lg:overflow-hidden flex flex-col justify-between bg-[#080909] pt-16 sm:pt-20 lg:pt-16 pb-0 overflow-x-clip scroll-mt-20"
    >
      {/* Background Subtle Tech Grid & Ambient Radial */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-[#D7FF00]/5 rounded-full blur-[140px]" />
      </div>

      {/* Interactive Background Grid Spotlight (8-12% neon-lime radial glow following mouse) */}
      <div
        className="absolute inset-0 pointer-events-none transition-opacity duration-700 ease-out z-[1]"
        style={{
          opacity: isHeroHovered ? 1 : 0,
          background: `radial-gradient(circle 380px at ${mousePos.x}px ${mousePos.y}px, rgba(215, 255, 0, 0.10), transparent 72%)`,
        }}
        aria-hidden="true"
      />

      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 relative z-10 flex-1 flex flex-col justify-center py-4 sm:py-6 lg:py-2 min-h-0">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8 lg:gap-6 h-full max-h-[820px]">
          
          {/* ================= LEFT COLUMN (~48%) ================= */}
          <div className="w-full lg:w-[48%] space-y-3.5 sm:space-y-4 lg:space-y-4 text-left">
            {/* Eyebrow text + Decorative Line with Typewriter Effect */}
            <div className="flex items-center gap-3 min-h-[22px]">
              <span className="text-[#D7FF00] text-xs sm:text-[13px] font-bold tracking-[0.22em] uppercase font-mono inline-flex items-center">
                <span className="sr-only">{fullEyebrow}</span>
                <span aria-hidden="true" suppressHydrationWarning>{displayedEyebrow}</span>
                <span
                  className={`inline-block w-1.5 h-3.5 bg-[#D7FF00] ml-1 rounded-[0.5px] transition-opacity ${
                    isTypingComplete
                      ? 'animate-terminal-cursor opacity-65'
                      : 'opacity-100 shadow-[0_0_6px_rgba(215,255,0,0.8)]'
                  }`}
                  aria-hidden="true"
                />
              </span>
              <span className="h-[1px] w-16 sm:w-24 bg-gradient-to-r from-[#D7FF00] to-transparent opacity-70" />
            </div>

            {/* Main Heading — Oversized, Dominant with Cyber Text Decode Animation */}
            <HeroScrambleName
              firstName={firstName}
              middleName={middleName}
              lastName={lastName}
            />

            {/* Professional Title */}
            <div className="text-[#A5A5A5] text-sm sm:text-base font-medium tracking-wide">
              <span>{title}</span>
            </div>

            {/* Description — Max width ~500px */}
            <p className="text-[#888888] text-sm sm:text-lg leading-relaxed max-w-[500px]">
              &ldquo;{tagline}&rdquo;
            </p>

            {/* Primary Actions — Exactly Two Buttons with Magnetic CTA & Sheen Sweep */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
              <a
                href="#projects"
                onClick={scrollToProjects}
                onMouseMove={handleMagneticMove}
                onMouseLeave={handleMagneticLeave}
                style={{
                  transform: `translate3d(${magneticOffset.x}px, ${magneticOffset.y}px, 0)`,
                }}
                className="relative overflow-hidden group inline-flex items-center justify-center gap-2 bg-[#D7FF00] text-black font-extrabold text-sm sm:text-base px-5 py-3 sm:px-7 sm:py-3.5 rounded hover:bg-[#cbf500] hover:shadow-[0_0_20px_rgba(215,255,0,0.45)] transition-all duration-200"
              >
                {/* Diagonal Light Sheen Sweep */}
                <span
                  className="absolute inset-0 -translate-x-[160%] skew-x-[-25deg] bg-gradient-to-r from-transparent via-white/45 to-transparent group-hover:translate-x-[160%] transition-transform duration-700 ease-out pointer-events-none"
                  aria-hidden="true"
                />
                <span className="relative z-10">View Projects</span>
                <ArrowUpRight size={18} strokeWidth={2.5} className="relative z-10" />
              </a>

              <a
                href={cvUrl}
                download="Md_Shorif_Mia_CV.pdf"
                className="relative overflow-hidden group inline-flex items-center justify-center gap-2 bg-transparent text-[#D7FF00] border border-[#D7FF00] font-bold text-sm sm:text-base px-5 py-3 sm:px-6 sm:py-3.5 rounded hover:bg-[#D7FF00]/10 hover:shadow-[0_0_14px_rgba(215,255,0,0.25)] transition-all duration-200"
              >
                {/* Diagonal Light Sheen Sweep */}
                <span
                  className="absolute inset-0 -translate-x-[160%] skew-x-[-25deg] bg-gradient-to-r from-transparent via-[#D7FF00]/30 to-transparent group-hover:translate-x-[160%] transition-transform duration-700 ease-out pointer-events-none"
                  aria-hidden="true"
                />
                <Download size={18} className="relative z-10" />
                <span className="relative z-10">Download CV</span>
              </a>
            </div>

            {/* Stats Card in Left Column */}
            <div className="pt-1 sm:pt-2 w-full">
              <Stats items={stats} className="!px-0 !max-w-none" />
            </div>
          </div>

          {/* ================= RIGHT COLUMN (~52%) ================= */}
          <div className="w-full lg:w-[52%] relative flex items-center justify-center py-2 sm:py-4 lg:py-0 min-h-0 md:min-h-[480px] lg:min-h-0 lg:h-full overflow-visible">
            
            {/* Centered Mobile Visual Group Container */}
            <div className="relative w-full max-w-sm mx-auto md:max-w-none flex items-center justify-center overflow-x-hidden md:overflow-visible">
              
              {/* Background Element 1: Animated Wireframe Orbital Globe with Reverse Depth Parallax */}
              <div
                style={{
                  transform: `translate3d(${parallax.x * -12}px, ${parallax.y * -12}px, 0)`,
                }}
                className="absolute left-1/2 md:left-[38%] lg:left-[40%] top-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] xs:w-[320px] sm:w-[400px] md:w-[440px] lg:w-[500px] h-[280px] xs:h-[320px] sm:h-[400px] md:h-[440px] lg:h-[500px] pointer-events-none select-none z-0 transition-transform duration-300 ease-out"
              >
                {/* Soft Neon-Lime Ambient Glow */}
                <div className="absolute inset-8 sm:inset-10 bg-[#D7FF00]/[0.05] rounded-full blur-2xl sm:blur-3xl animate-globe-glow pointer-events-none" />

                <svg viewBox="0 0 500 500" className="w-full h-full stroke-[#D7FF00]" fill="none">
                  {/* Clockwise rotating outer orbital dashed rings */}
                  <g className="animate-globe-orbit-cw origin-center opacity-30">
                    <circle cx="250" cy="250" r="230" strokeWidth="1" strokeDasharray="4 6" />
                    <circle cx="250" cy="250" r="180" strokeWidth="0.8" strokeDasharray="3 7" />
                  </g>

                  {/* Counter-clockwise rotating inner orbital depth ellipses */}
                  <g className="animate-globe-orbit-ccw origin-center opacity-35">
                    <ellipse cx="250" cy="250" rx="230" ry="85" strokeWidth="0.8" />
                    <ellipse cx="250" cy="250" rx="85" ry="230" strokeWidth="0.8" />
                  </g>

                  {/* Static reference meridians for depth & stability */}
                  <g className="opacity-20">
                    <ellipse cx="250" cy="250" rx="230" ry="165" strokeWidth="0.7" />
                    <ellipse cx="250" cy="250" rx="165" ry="230" strokeWidth="0.7" />
                    <line x1="20" y1="250" x2="480" y2="250" strokeWidth="0.7" strokeDasharray="3 4" />
                    <line x1="250" y1="20" x2="250" y2="480" strokeWidth="0.7" strokeDasharray="3 4" />
                  </g>
                </svg>
              </div>

              {/* Background Element 2: Monochrome Abstract Technical Texture Card with Depth Parallax */}
              <div
                style={{
                  transform: `translate3d(${parallax.x * -6}px, ${parallax.y * -6}px, 0)`,
                }}
                className="absolute left-2 sm:left-4 lg:left-6 top-10 sm:top-14 w-36 sm:w-44 h-48 sm:h-56 border border-[#303030]/60 bg-[#101111]/70 -rotate-6 rounded p-3 pointer-events-none opacity-40 hidden sm:block z-0 transition-transform duration-300 ease-out"
              >
                <div className="w-full h-full border border-dashed border-[#303030] flex flex-col justify-between p-2">
                  <span className="text-[9px] font-mono text-[#777777]">SYS.NODE//0x4A</span>
                  <div className="space-y-1">
                    <div className="h-1 bg-[#303030] rounded w-3/4" />
                    <div className="h-1 bg-[#303030] rounded w-1/2" />
                    <div className="h-1 bg-[#D7FF00]/40 rounded w-2/3" />
                  </div>
                </div>
              </div>

              {/* Curved Sketched Text near Portrait */}
              <div className="absolute left-0 sm:left-2 lg:left-4 top-1/2 -translate-y-8 pointer-events-none hidden md:block z-0">
                <div className="text-[11px] font-mono text-[#A5A5A5]/70 italic tracking-wider -rotate-12 select-none">
                  <div>Same Curiosity</div>
                  <div className="text-[#D7FF00]">Brighter Security</div>
                  <svg className="w-8 h-8 text-[#D7FF00]/60 mt-1" viewBox="0 0 50 50" fill="none">
                    <path d="M10 C 25 20, 35 30, 40 40" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
                    <polygon points="40,35 43,42 35,42" fill="currentColor" />
                  </svg>
                </div>
              </div>

              {/* Personal Portrait with Smooth Fade Mask, Subtle Architectural Backdrop & Anchor Line */}
              <div
                style={{
                  transform: `translate3d(${parallax.x * 4}px, ${parallax.y * 4}px, 0)`,
                }}
                className="relative z-20 w-[280px] xs:w-[310px] sm:w-[340px] md:w-[360px] lg:w-[380px] xl:w-[440px] flex flex-col items-center justify-center translate-x-0 md:-translate-x-6 lg:-translate-x-9 xl:-translate-x-12 transition-transform duration-300 ease-out"
              >
                {/* Subtle Architectural Grid & Soft Radial Ambient Glow Behind Lower Half */}
                <div
                  className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[140%] h-[62%] pointer-events-none select-none z-0"
                  aria-hidden="true"
                >
                  <div
                    className="absolute inset-0 opacity-[0.11]"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(255,255,255,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)',
                      backgroundSize: '28px 28px',
                      maskImage: 'radial-gradient(ellipse 68% 65% at 50% 60%, black 10%, transparent 72%)',
                      WebkitMaskImage: 'radial-gradient(ellipse 68% 65% at 50% 60%, black 10%, transparent 72%)',
                    }}
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background: 'radial-gradient(ellipse 55% 50% at 50% 65%, rgba(215, 255, 0, 0.08), transparent 70%)',
                    }}
                  />
                </div>

                <div className="relative z-10 w-full animate-portrait-float">
                  <div className="animate-portrait-zoom-settle">
                    <Image
                      src={portrait}
                      alt={`${firstName} ${middleName} ${lastName} — Personal Portrait`}
                      width={460}
                      height={580}
                      priority
                      style={{
                        maskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(to bottom, black 75%, transparent 100%)',
                      }}
                      className="w-full h-auto max-h-[62vh] lg:max-h-[72vh] object-contain portrait-hover-glow cursor-pointer"
                    />
                  </div>
                </div>

                {/* Ultra-thin 1px Horizontal Fade-Out Accent Line at Base */}
                <div
                  className="relative z-20 w-[88%] max-w-[380px] h-[1px] -mt-[1px] bg-gradient-to-r from-transparent via-[#D7FF00]/30 to-transparent pointer-events-none"
                  aria-hidden="true"
                />
              </div>

              {/* Floating Terminal Widget with Forward Parallax */}
              <div
                style={{
                  transform: `translate3d(${parallax.x * 14}px, ${parallax.y * 14}px, 0)`,
                }}
                className="absolute -top-1 xs:top-0 sm:top-2 md:top-4 lg:top-6 right-0 xs:right-1 sm:right-0 md:-right-4 lg:-right-8 xl:-right-12 z-10 md:z-30 scale-[0.74] xs:scale-[0.80] sm:scale-90 md:scale-100 origin-top-right -rotate-2 md:-rotate-4 animate-terminal-float pointer-events-none sm:pointer-events-auto transition-transform duration-300 ease-out"
              >
                <TerminalCard lines={profile?.terminalLines} />
              </div>

              {/* Floating Focus Areas Lime Card — Bottom Right, Tilted & with Forward Parallax + Staggered Idle Float */}
              <div
                style={{
                  transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 20}px, 0)`,
                }}
                className="absolute bottom-2 sm:bottom-6 md:bottom-10 right-1 sm:right-2 lg:right-4 z-30 transition-transform duration-300 ease-out scale-[0.80] xs:scale-[0.85] sm:scale-90 md:scale-100 origin-bottom-right"
              >
                <div className="animate-sticky-float transition-transform hover:rotate-0 duration-200">
                  <div className="bg-[#D7FF00] text-black border-2 border-black rounded-sm px-3 py-2 sm:px-5 sm:py-3.5 shadow-[0_8px_20px_rgba(0,0,0,0.7)] select-none">
                    <div className="font-extrabold text-[11px] sm:text-[13px] tracking-wide leading-tight space-y-0.5 font-mono">
                      {focusAreas.map((area) => (
                        <div key={area}>{area}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Sketched Annotation next to Sticky Card */}
              <div className="absolute bottom-6 right-36 sm:right-40 pointer-events-none hidden lg:block text-right">
                <div className="text-[11px] font-mono text-[#A5A5A5] italic leading-tight space-y-0.5 select-none">
                  <div>Ideas</div>
                  <div>Tools</div>
                  <div>Research</div>
                  <div className="text-white font-semibold">Impact</div>
                </div>
                <svg className="w-12 h-6 text-[#D7FF00]/70 ml-auto mt-1" viewBox="0 0 60 30" fill="none">
                  <path d="M10 C 25 20, 45 20, 55 10" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
                  <polygon points="52,7 58,9 56,15" fill="currentColor" />
                </svg>
              </div>

              {/* Top Right Crosshair & Vertical Words */}
              <div className="absolute top-2 -right-4 sm:-right-2 lg:right-0 pointer-events-none hidden xl:flex flex-col items-end text-[10px] font-mono tracking-widest text-[#777777] select-none">
                <span className="text-[#D7FF00] text-base font-bold mb-2">+</span>
                <span className="hover:text-white transition-colors">EXPLORE</span>
                <span className="text-[#D7FF00]">LEARN</span>
                <span className="hover:text-white transition-colors">RESEARCH</span>
                <span className="hover:text-white transition-colors">BUILD</span>
                <span className="hover:text-white transition-colors">SHARE</span>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Yellow Divider separating Landing Page from Next Section */}
      <div className="w-full border-b-2 border-[#D7FF00]/60 shadow-[0_0_12px_rgba(215,255,0,0.35)] relative z-20 shrink-0" />
    </section>
  );
}