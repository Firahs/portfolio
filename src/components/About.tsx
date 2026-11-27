'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { Mail, ExternalLink, ShieldCheck, Terminal, Award, RotateCw } from 'lucide-react';
import { GithubIcon, LinkedinIcon } from './SocialIcons';
import { profile } from '../data/profile';

function ScrambleText({ text, className = '' }: { text: string; className?: string }) {
  const [displayText, setDisplayText] = useState(text);
  const isScramblingRef = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const chars = '0123456789ABCDEF!@#$%&*<>_/{}/~';

  const triggerScramble = () => {
    if (isScramblingRef.current) return;
    isScramblingRef.current = true;
    let iteration = 0;
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setDisplayText(
        text
          .split('')
          .map((char, index) => {
            if (char === ' ' || char === '/' || char === '@' || char === '.') return char;
            if (index < iteration) {
              return text[index];
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join('')
      );

      if (iteration >= text.length) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setDisplayText(text);
        isScramblingRef.current = false;
      }
      iteration += 1 / 2;
    }, 28);
  };

  useEffect(() => {
    setDisplayText(text);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [text]);

  return (
    <span onMouseEnter={triggerScramble} className={`cursor-default inline-block ${className}`}>
      {displayText}
    </span>
  );
}

function ProfileCard({ activeProfile }: { activeProfile: any }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50 });
  const [isHovered, setIsHovered] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [scanKey, setScanKey] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    // Smooth 3D perspective tilt (max ~7 deg)
    const rotateY = (x - 0.5) * 14;
    const rotateX = -(y - 0.5) * 14;

    setTilt({
      rotateX,
      rotateY,
      sheenX: x * 100,
      sheenY: y * 100,
    });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setTilt({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50 });
  };

  const triggerScanline = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    setScanKey((prev) => prev + 1);
    setIsScanning(true);
    scanTimeoutRef.current = setTimeout(() => {
      setIsScanning(false);
    }, 750);
  };

  useEffect(() => {
    return () => {
      if (scanTimeoutRef.current) clearTimeout(scanTimeoutRef.current);
    };
  }, []);

  const focusModules = [
    'Web VAPT',
    'Network Pentesting',
    'Recon',
    'OWASP Top 10',
    'Linux',
    'Python/Bash',
  ];

  const dossierRows = [
    { label: 'SUBJECT', value: 'MD. Shorif Mia (@Mr.M33k)', highlight: false, statusDot: false },
    { label: 'ID', value: 'IU_CSE_26', highlight: false, statusDot: false },
    { label: 'CLEARANCE', value: 'RESEARCHER', highlight: true, statusDot: false },
    { label: 'STATUS', value: 'ACTIVE', highlight: true, statusDot: true },
  ];

  const barcodeWidths = [2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2];

  const linkTrays = [
    {
      href: activeProfile.social?.github || 'https://github.com/Firahs',
      label: 'github.com/Firahs',
      external: true,
      icon: <GithubIcon size={14} className="text-[#b8ff2c] transition-transform duration-200 group-hover/link:scale-110 shrink-0" />,
    },
    {
      href: activeProfile.social?.linkedin || 'https://linkedin.com/in/sharif-cse26',
      label: 'linkedin.com/in/sharif-cse26',
      external: true,
      icon: <LinkedinIcon size={14} className="text-[#b8ff2c] transition-transform duration-200 group-hover/link:scale-110 shrink-0" />,
    },
    {
      href: activeProfile.social?.tryhackme || 'https://tryhackme.com/p/Mr.M33k',
      label: 'tryhackme.com/p/Mr.M33k',
      external: true,
      icon: <Terminal size={14} className="text-[#b8ff2c] transition-transform duration-200 group-hover/link:scale-110 shrink-0" />,
    },
    {
      href: `mailto:${activeProfile.email || 'sa21iu.cse@gmail.com'}`,
      label: activeProfile.email || 'sa21iu.cse@gmail.com',
      external: false,
      icon: <Mail size={14} className="text-[#b8ff2c] transition-transform duration-200 group-hover/link:scale-110 shrink-0" />,
    },
  ];

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative w-full select-none"
      style={{ perspective: 1200 }}
    >
      {/* 3D Flipper Container */}
      <div
        className="relative w-full rounded-2xl"
        style={{
          transformStyle: 'preserve-3d',
          transform: isFlipped
            ? isHovered
              ? `rotateX(${tilt.rotateX}deg) rotateY(${180 + tilt.rotateY}deg)`
              : 'rotateY(180deg)'
            : isHovered
            ? `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`
            : 'rotateX(0deg) rotateY(0deg)',
          transition: isHovered
            ? 'transform 0.1s ease-out'
            : 'transform 0.65s cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        {/* ==================== FRONT SIDE ==================== */}
        <div
          className={`relative w-full rounded-2xl p-[6px] sm:p-[7px] hw-carbon-frame border border-[#3a4046]/80 shadow-[0_20px_48px_rgba(0,0,0,0.88),0_2px_0_rgba(255,255,255,0.08)_inset,0_-2px_6px_rgba(0,0,0,0.95)_inset,0_0_24px_rgba(184,255,44,0.08)] hover:border-[#b8ff2c]/45 hover:shadow-[0_24px_56px_rgba(0,0,0,0.92),0_0_30px_rgba(184,255,44,0.16)] transition-colors duration-300 group ${
            isFlipped ? 'pointer-events-none z-0' : 'pointer-events-auto z-10'
          }`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(0deg)',
          }}
        >
          {/* Corner Hardware Micro-Rivets on Carbon Frame */}
          <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />
          <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />
          <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />

          {/* Brushed Dark Anodized Aluminum Inner Chassis */}
          <div className="relative w-full rounded-[11px] hw-brushed-aluminum border border-[#2d3237] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.85)] overflow-hidden">
            {/* Subtle Inner Tactical Grid Overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.035]"
              style={{
                backgroundImage: `linear-gradient(#b8ff2c 1px, transparent 1px), linear-gradient(90deg, #b8ff2c 1px, transparent 1px)`,
                backgroundSize: '16px 16px',
              }}
            />

            {/* Dynamic Specular Glare & Metallic Sheen Overlay */}
            <div
              className="absolute inset-0 pointer-events-none rounded-[11px] transition-opacity duration-300 z-30"
              style={{
                opacity: isHovered && !isFlipped ? 1 : 0,
                background: `radial-gradient(circle 250px at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255, 255, 255, 0.14), rgba(184, 255, 44, 0.09) 38%, transparent 72%), linear-gradient(125deg, transparent 20%, rgba(255, 255, 255, 0.05) ${Math.max(25, tilt.sheenX - 10)}%, transparent ${Math.min(85, tilt.sheenX + 20)}%)`,
                mixBlendMode: 'screen',
              }}
            />

            {/* Neon Scanline Sweep triggered by Refresh button */}
            {isScanning && (
              <div
                key={scanKey}
                className="absolute left-0 right-0 top-0 h-16 pointer-events-none z-40 animate-hw-scanline"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(184, 255, 44, 0.12) 45%, rgba(184, 255, 44, 0.85) 50%, rgba(184, 255, 44, 0.15) 55%, transparent 100%)',
                  boxShadow: '0 0 18px rgba(184, 255, 44, 0.45)',
                }}
              />
            )}

            {/* Chamfered Neon Lime Top Edge Accent */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#b8ff2c]/75 to-transparent z-10" />

            {/* Recessed Metallic Terminal Header */}
            <div className="relative z-10 flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2 bg-gradient-to-b from-[#0b0d0e] to-[#131619] border-b border-[#252a2e] shadow-[inset_0_2px_4px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.06)] select-none">
              {/* 3 Glossy 3D-Shaded macOS Dots */}
              <div className="flex items-center gap-1.5 px-1.5 py-1 rounded-full bg-[#07090a] border border-[#1e2226] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)]">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#c0392b]/80 shadow-[0_1px_2px_rgba(0,0,0,0.8),0_0_5px_rgba(255,95,86,0.35)]"
                  style={{ background: 'radial-gradient(circle at 30% 30%, #ff8a82 0%, #ff5f56 45%, #c4362e 100%)' }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#b78313]/80 shadow-[0_1px_2px_rgba(0,0,0,0.8),0_0_5px_rgba(255,189,46,0.35)]"
                  style={{ background: 'radial-gradient(circle at 30% 30%, #ffe08a 0%, #ffbd2e 45%, #c48b11 100%)' }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#189426]/80 shadow-[0_1px_2px_rgba(0,0,0,0.8),0_0_5px_rgba(39,201,63,0.35)]"
                  style={{ background: 'radial-gradient(circle at 30% 30%, #7ef28e 0%, #27c93f 45%, #168f29 100%)' }}
                />
              </div>

              {/* Recessed Dark Terminal Address Bar */}
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#07090a] border border-[#22272c] shadow-[inset_0_1px_3px_rgba(0,0,0,0.92),0_1px_0_rgba(255,255,255,0.04)] text-[10.5px] font-mono text-[#a3aab2] tracking-tight truncate">
                <Terminal size={11} className="text-[#b8ff2c] shrink-0" />
                <span className="truncate">user@portfolio:~</span>
              </div>

              {/* Glowing Lime-Green bash Pill + Tactile Refresh Button */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#b8ff2c]/12 border border-[#b8ff2c]/45 text-[10px] font-mono text-[#b8ff2c] shadow-[0_0_10px_rgba(184,255,44,0.2),inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b8ff2c] animate-pulse shadow-[0_0_6px_#b8ff2c]" />
                  <span>bash</span>
                </div>
                <button
                  type="button"
                  onClick={triggerScanline}
                  className="w-6 h-5 flex items-center justify-center rounded bg-gradient-to-b from-[#202428] to-[#111417] hover:from-[#262b30] hover:to-[#16191d] border border-[#32383e] hover:border-[#b8ff2c]/60 text-[#aeb5bc] hover:text-[#b8ff2c] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_3px_rgba(0,0,0,0.75)] active:translate-y-[0.5px] transition-all cursor-pointer"
                  title="Rescan Hardware Badge"
                  aria-label="Trigger badge scanline refresh"
                >
                  <RotateCw size={10} className={isScanning ? 'animate-spin text-[#b8ff2c]' : ''} />
                </button>
              </div>
            </div>

            {/* Hardware Chassis Content Body */}
            <div className="relative z-10 p-3.5 sm:p-4 flex flex-col items-center">
              {/* Command Row + Embossed FLIP ID Button */}
              <div className="w-full flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#23282d] text-[10px] font-mono text-[#8b9299]">
                <span className="flex items-center gap-1.5">
                  <span className="text-[#b8ff2c] font-bold">$</span>
                  <span>whoami --sec-id</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(true);
                  }}
                  className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#b8ff2c] bg-gradient-to-b from-[#202528] to-[#101316] hover:from-[#252c22] hover:to-[#141a12] px-2.5 py-1 rounded border border-[#b8ff2c]/70 hover:border-[#b8ff2c] transition-all cursor-pointer font-mono font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_6px_rgba(0,0,0,0.75),0_0_10px_rgba(184,255,44,0.2)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_16px_rgba(184,255,44,0.45)] active:translate-y-[0.5px] group/btn"
                  title="Flip ID Card for Security Clearance"
                >
                  <RotateCw size={10} className="group-hover/btn:rotate-180 transition-transform duration-500" />
                  <span>FLIP ID</span>
                </button>
              </div>

              {/* Cybernetic Portrait Ring with SVG PCB Traces & HUD Radar Ticks */}
              <div className="relative w-full flex items-center justify-center mb-3 group/avatar">
                {/* Left & Right SVG PCB Circuit Traces */}
                <svg
                  className="absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-24 pointer-events-none select-none opacity-65"
                  viewBox="0 0 320 96"
                  fill="none"
                  aria-hidden="true"
                >
                  {/* Left PCB Traces */}
                  <path d="M8 32 H54 L66 44 H104" stroke="#b8ff2c" strokeWidth="1" strokeOpacity="0.35" />
                  <path d="M18 48 H100" stroke="#475058" strokeWidth="1" strokeOpacity="0.7" />
                  <path d="M12 64 H50 L62 52 H104" stroke="#b8ff2c" strokeWidth="1" strokeOpacity="0.28" />
                  <circle cx="8" cy="32" r="2.2" fill="#b8ff2c" fillOpacity="0.75" />
                  <circle cx="18" cy="48" r="2" fill="#6b7280" />
                  <circle cx="12" cy="64" r="2.2" fill="#b8ff2c" fillOpacity="0.55" />

                  {/* Right PCB Traces */}
                  <path d="M312 32 H266 L254 44 H216" stroke="#b8ff2c" strokeWidth="1" strokeOpacity="0.35" />
                  <path d="M302 48 H220" stroke="#475058" strokeWidth="1" strokeOpacity="0.7" />
                  <path d="M308 64 H270 L258 52 H216" stroke="#b8ff2c" strokeWidth="1" strokeOpacity="0.28" />
                  <circle cx="312" cy="32" r="2.2" fill="#b8ff2c" fillOpacity="0.75" />
                  <circle cx="302" cy="48" r="2" fill="#6b7280" />
                  <circle cx="308" cy="64" r="2.2" fill="#b8ff2c" fillOpacity="0.55" />
                </svg>

                <div className="relative">
                  {/* Rotating Concentric HUD Radar Ring with Tick Marks */}
                  <svg
                    className="absolute -inset-3.5 w-[calc(100%+28px)] h-[calc(100%+28px)] animate-spin pointer-events-none select-none"
                    style={{ animationDuration: '28s' }}
                    viewBox="0 0 140 140"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle cx="70" cy="70" r="66" stroke="#2d343a" strokeWidth="1" />
                    <circle
                      cx="70"
                      cy="70"
                      r="62"
                      stroke="#b8ff2c"
                      strokeWidth="1.25"
                      strokeOpacity="0.5"
                      strokeDasharray="10 6 3 6"
                    />
                    {Array.from({ length: 24 }).map((_, i) => {
                      const angle = (i * 15 * Math.PI) / 180;
                      const isMajor = i % 3 === 0;
                      const r1 = isMajor ? 56 : 58.5;
                      const r2 = 62;
                      const x1 = (70 + r1 * Math.cos(angle)).toFixed(2);
                      const y1 = (70 + r1 * Math.sin(angle)).toFixed(2);
                      const x2 = (70 + r2 * Math.cos(angle)).toFixed(2);
                      const y2 = (70 + r2 * Math.sin(angle)).toFixed(2);
                      return (
                        <line
                          key={i}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={isMajor ? '#b8ff2c' : '#6c757d'}
                          strokeWidth={isMajor ? '1.4' : '0.8'}
                          strokeOpacity={isMajor ? '0.85' : '0.5'}
                        />
                      );
                    })}
                  </svg>

                  {/* Metallic Beveled Portrait Ring + Neon Lime Inner Rim */}
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[3px] bg-gradient-to-b from-[#666e76] via-[#2c3136] to-[#14171a] shadow-[0_8px_20px_rgba(0,0,0,0.85),0_0_22px_rgba(184,255,44,0.22),inset_0_1px_1px_rgba(255,255,255,0.3)] group-hover/avatar:shadow-[0_10px_24px_rgba(0,0,0,0.9),0_0_28px_rgba(184,255,44,0.38)] transition-all duration-300">
                    <div className="w-full h-full rounded-full p-[2px] bg-gradient-to-b from-[#b8ff2c] via-[#b8ff2c]/50 to-[#1f2428]">
                      <div className="w-full h-full rounded-full overflow-hidden bg-[#0A0C0C] relative shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]">
                        <Image
                          src="/images/card%20profile.jpeg"
                          alt={activeProfile.name || 'MD. Shorif Mia'}
                          fill
                          sizes="(max-width: 640px) 96px, 112px"
                          priority
                          className="object-cover object-center transition-transform duration-500 group-hover/avatar:scale-105"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Anchored ONLINE Status Pill */}
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 bg-gradient-to-b from-[#16191c] to-[#0a0c0d] border border-[#b8ff2c]/70 rounded-full text-[9px] font-mono text-[#b8ff2c] font-bold tracking-wider flex items-center gap-1.5 shadow-[0_4px_10px_rgba(0,0,0,0.85),0_0_10px_rgba(184,255,44,0.2)] whitespace-nowrap z-10">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#b8ff2c] animate-pulse shadow-[0_0_8px_#b8ff2c]" />
                    <span>ONLINE</span>
                  </div>
                </div>
              </div>

              {/* Identity Text with Cyber Scramble Decoder on Hover */}
              <div className="text-center w-full mt-1">
                <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
                  <ScrambleText text={activeProfile.name || 'MD. Shorif Mia'} />
                </h3>

                {/* Username with blinking cursor */}
                <div className="flex items-center justify-center gap-1 text-[11px] sm:text-xs font-mono text-[#b8ff2c] mt-0.5 font-semibold">
                  <ScrambleText text="@Mr.M33k // Firahs" />
                  <span className="inline-block w-1.5 h-3.5 bg-[#b8ff2c] animate-pulse align-middle shadow-[0_0_6px_rgba(184,255,44,0.7)]" />
                </div>

                {/* Professional Title */}
                <p className="text-[11px] sm:text-xs text-[#a3aab2] mt-1.5 leading-relaxed font-sans max-w-xs mx-auto">
                  {activeProfile.title || 'Cybersecurity Researcher & CSE Undergraduate at Islamic University, Kushtia.'}
                </p>
              </div>

              {/* Brushed Metal Role Bar */}
              <div className="w-full mt-3 py-1.5 px-3 hw-brushed-silver-bar border border-[#6e767e] rounded text-[10px] font-mono flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="text-[#0c0e10] font-extrabold tracking-wide drop-shadow-[0_1px_0_rgba(255,255,255,0.5)]">
                    ROLE:
                  </span>
                  <span className="text-[#16191c] font-bold drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
                    VAPT &amp; RESEARCH
                  </span>
                </span>
                <span className="text-[#3e444a] font-bold">//</span>
                <span className="text-[#14171a] font-bold drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
                  IU_CSE_26
                </span>
              </div>

              {/* Beveled Hardware Link Trays */}
              <div className="w-full mt-3 pt-2.5 border-t border-[#23282d] space-y-1.5 font-mono text-xs">
                {linkTrays.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="relative overflow-hidden flex items-center justify-between px-3 py-1.5 rounded bg-gradient-to-b from-[#1a1e22] to-[#101315] hover:from-[#1f2428] hover:to-[#13171a] border border-[#2c3137] hover:border-[#b8ff2c]/60 text-[#b0b7be] hover:text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-1px_2px_rgba(0,0,0,0.75),0_2px_4px_rgba(0,0,0,0.45)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_0_14px_rgba(184,255,44,0.16)] transition-all duration-200 group/link"
                  >
                    <span className="absolute left-0 top-0 bottom-0 w-[2.5px] bg-[#b8ff2c] -translate-x-full group-hover/link:translate-x-0 transition-transform duration-200 shadow-[0_0_8px_#b8ff2c]" />
                    <span className="flex items-center gap-2 min-w-0">
                      {item.icon}
                      <span className="truncate text-[11px]">{item.label}</span>
                    </span>
                    <ExternalLink
                      size={11}
                      className="text-[#636b73] group-hover/link:text-[#b8ff2c] group-hover/link:translate-x-0.5 transition-all shrink-0"
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ==================== BACK SIDE (SECURITY CLEARANCE) ==================== */}
        <div
          className={`absolute inset-0 w-full h-full rounded-2xl p-[6px] sm:p-[7px] hw-carbon-frame border border-[#3a4046]/80 shadow-[0_20px_48px_rgba(0,0,0,0.9),0_2px_0_rgba(255,255,255,0.08)_inset,0_-2px_6px_rgba(0,0,0,0.95)_inset,0_0_26px_rgba(184,255,44,0.14)] hover:border-[#b8ff2c]/45 transition-colors duration-300 ${
            isFlipped ? 'pointer-events-auto z-10' : 'pointer-events-none z-0'
          }`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          {/* Corner Hardware Micro-Rivets on Carbon Frame */}
          <span className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />
          <span className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />
          <span className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#2a2f34] border border-[#0b0d0e] shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)] z-20 pointer-events-none" />

          {/* Brushed Dark Anodized Aluminum Inner Chassis */}
          <div className="relative w-full h-full rounded-[11px] hw-brushed-aluminum border border-[#2d3237] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),inset_0_-1px_0_rgba(0,0,0,0.85)] overflow-hidden flex flex-col justify-between">
            {/* Subtle Inner Tactical Grid Overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.035]"
              style={{
                backgroundImage: `linear-gradient(#b8ff2c 1px, transparent 1px), linear-gradient(90deg, #b8ff2c 1px, transparent 1px)`,
                backgroundSize: '16px 16px',
              }}
            />

            {/* Dynamic Specular Glare & Metallic Sheen Overlay */}
            <div
              className="absolute inset-0 pointer-events-none rounded-[11px] transition-opacity duration-300 z-30"
              style={{
                opacity: isHovered && isFlipped ? 1 : 0,
                background: `radial-gradient(circle 250px at ${100 - tilt.sheenX}% ${tilt.sheenY}%, rgba(255, 255, 255, 0.14), rgba(184, 255, 44, 0.09) 38%, transparent 72%), linear-gradient(125deg, transparent 20%, rgba(255, 255, 255, 0.05) ${Math.max(25, 100 - tilt.sheenX - 10)}%, transparent ${Math.min(85, 100 - tilt.sheenX + 20)}%)`,
                mixBlendMode: 'screen',
              }}
            />

            {/* Neon Scanline Sweep triggered by Refresh button */}
            {isScanning && (
              <div
                key={`back-${scanKey}`}
                className="absolute left-0 right-0 top-0 h-16 pointer-events-none z-40 animate-hw-scanline"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(184, 255, 44, 0.12) 45%, rgba(184, 255, 44, 0.85) 50%, rgba(184, 255, 44, 0.15) 55%, transparent 100%)',
                  boxShadow: '0 0 18px rgba(184, 255, 44, 0.45)',
                }}
              />
            )}

            {/* Chamfered Neon Lime Top Edge Accent */}
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#b8ff2c]/75 to-transparent z-10" />

            {/* 1. Top Recessed Metallic Terminal Bar */}
            <div className="relative z-10 flex items-center justify-between gap-2 px-3 sm:px-3.5 py-2 bg-gradient-to-b from-[#0b0d0e] to-[#131619] border-b border-[#252a2e] shadow-[inset_0_2px_4px_rgba(0,0,0,0.85),0_1px_0_rgba(255,255,255,0.06)] select-none">
              {/* 3 Glossy 3D-Shaded macOS Window Dots */}
              <div className="flex items-center gap-1.5 px-1.5 py-1 rounded-full bg-[#07090a] border border-[#1e2226] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)] shrink-0">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#c0392b]/80 shadow-[0_1px_2px_rgba(0,0,0,0.8),0_0_5px_rgba(255,95,86,0.35)]"
                  style={{ background: 'radial-gradient(circle at 30% 30%, #ff8a82 0%, #ff5f56 45%, #c4362e 100%)' }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#b78313]/80 shadow-[0_1px_2px_rgba(0,0,0,0.8),0_0_5px_rgba(255,189,46,0.35)]"
                  style={{ background: 'radial-gradient(circle at 30% 30%, #ffe08a 0%, #ffbd2e 45%, #c48b11 100%)' }}
                />
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#189426]/80 shadow-[0_1px_2px_rgba(0,0,0,0.8),0_0_5px_rgba(39,201,63,0.35)]"
                  style={{ background: 'radial-gradient(circle at 30% 30%, #7ef28e 0%, #27c93f 45%, #168f29 100%)' }}
                />
              </div>

              {/* Recessed Dark Terminal Address Pill */}
              <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#07090a] border border-[#22272c] shadow-[inset_0_1px_3px_rgba(0,0,0,0.92),0_1px_0_rgba(255,255,255,0.04)] text-[10.5px] font-mono text-[#a3aab2] tracking-tight truncate">
                <span className="text-[#b8ff2c] font-bold shrink-0">&gt;_</span>
                <span className="truncate">sec-clearance:~</span>
              </div>

              {/* Glowing Lime-Green root Pill + Tactile Refresh Button */}
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#b8ff2c]/12 border border-[#b8ff2c]/45 text-[10px] font-mono text-[#b8ff2c] shadow-[0_0_10px_rgba(184,255,44,0.2),inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#b8ff2c] animate-pulse shadow-[0_0_6px_#b8ff2c]" />
                  <span>root</span>
                </div>
                <button
                  type="button"
                  onClick={triggerScanline}
                  className="w-6 h-5 flex items-center justify-center rounded bg-gradient-to-b from-[#202428] to-[#111417] hover:from-[#262b30] hover:to-[#16191d] border border-[#32383e] hover:border-[#b8ff2c]/60 text-[#aeb5bc] hover:text-[#b8ff2c] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_3px_rgba(0,0,0,0.75)] active:translate-y-[0.5px] transition-all cursor-pointer"
                  title="Rescan Security Clearance"
                  aria-label="Trigger clearance scanline refresh"
                >
                  <RotateCw size={10} className={isScanning ? 'animate-spin text-[#b8ff2c]' : ''} />
                </button>
              </div>
            </div>

            {/* Hardware Chassis Content Body */}
            <div className="relative z-10 p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 overflow-hidden">
              {/* 2. Command Row & Embossed FLIP FRONT Button */}
              <div className="w-full flex items-center justify-between gap-2 pb-2 border-b border-[#23282d] text-[10px] font-mono text-[#8b9299]">
                <span className="flex items-center gap-1.5 truncate">
                  <span className="text-[#b8ff2c] font-bold shrink-0">$</span>
                  <span className="truncate">cat /etc/sec-clearance.conf</span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFlipped(false);
                  }}
                  className="flex items-center gap-1 text-[9px] uppercase tracking-wider text-[#b8ff2c] bg-gradient-to-b from-[#202528] to-[#101316] hover:from-[#252c22] hover:to-[#141a12] px-2.5 py-1 rounded border border-[#b8ff2c]/70 hover:border-[#b8ff2c] transition-all cursor-pointer font-mono font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_2px_6px_rgba(0,0,0,0.75),0_0_10px_rgba(184,255,44,0.2)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_16px_rgba(184,255,44,0.45)] active:translate-y-[0.5px] shrink-0 group/btn"
                  title="Return to Profile"
                >
                  <RotateCw size={10} className="group-hover/btn:-rotate-180 transition-transform duration-500" />
                  <span>↻ FLIP FRONT</span>
                </button>
              </div>

              {/* 3. Recessed Clearance Dossier Panel */}
              <div className="w-full rounded-lg bg-[#080a0c]/95 border border-[#22272c] shadow-[inset_0_2px_6px_rgba(0,0,0,0.92),0_1px_0_rgba(255,255,255,0.05)] divide-y divide-[#1b2024] font-mono text-[10.5px]">
                {dossierRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between gap-2 px-3 py-1.5">
                    <span className="text-[#7c848c] tracking-wider uppercase text-[9.5px] shrink-0">
                      {row.label}
                    </span>
                    <span
                      className={`font-bold flex items-center gap-1.5 text-right truncate ${
                        row.highlight ? 'text-[#b8ff2c]' : 'text-white'
                      }`}
                    >
                      {row.statusDot && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#b8ff2c] animate-pulse shadow-[0_0_8px_#b8ff2c] shrink-0" />
                      )}
                      <span className="truncate">{row.value}</span>
                    </span>
                  </div>
                ))}
              </div>

              {/* 4. Operational Focus Areas Section */}
              <div className="w-full">
                <div className="flex items-center justify-between text-[9.5px] font-mono mb-1.5">
                  <span className="text-[#828991] tracking-wider">// OPERATIONAL FOCUS AREAS</span>
                  <span className="text-[#b8ff2c] font-semibold">[06 MODULES]</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {focusModules.map((mod) => (
                    <span
                      key={mod}
                      className="px-2 py-0.5 rounded bg-gradient-to-b from-[#161a1e] to-[#0d1012] border border-[#b8ff2c]/40 hover:border-[#b8ff2c] text-[10px] font-mono text-[#b8ff2c] shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_-1px_2px_rgba(0,0,0,0.8)] hover:shadow-[0_0_12px_rgba(184,255,44,0.28)] transition-all duration-200 cursor-default"
                    >
                      {mod}
                    </span>
                  ))}
                </div>
              </div>

              {/* 5. Tilt-Reactive Holographic Security Strip */}
              <div
                className="relative w-full rounded-md px-3 py-1.5 border border-[#b8ff2c]/45 overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.45),inset_0_-1px_2px_rgba(0,0,0,0.45),0_2px_8px_rgba(0,0,0,0.65)]"
                style={{
                  backgroundImage: `linear-gradient(${115 + tilt.rotateY * 2.2}deg, #9ce62b 0%, #5eead4 24%, #38bdf8 48%, #d4dce4 72%, #b8ff2c 100%)`,
                  backgroundSize: '180% 180%',
                  backgroundPosition: `${100 - tilt.sheenX}% ${tilt.sheenY}%`,
                  transition: isHovered ? 'background-position 0.08s ease-out' : 'background-position 0.45s ease-out',
                }}
              >
                <div
                  className="absolute inset-0 pointer-events-none opacity-35"
                  style={{
                    background: `radial-gradient(circle 120px at ${100 - tilt.sheenX}% ${tilt.sheenY}%, rgba(255,255,255,0.85), transparent 70%)`,
                  }}
                />
                <div className="relative z-10 flex items-center justify-between text-[9.5px] font-mono font-extrabold tracking-wider text-[#0c1114] drop-shadow-[0_1px_0_rgba(255,255,255,0.45)]">
                  <span>SEC-AUTH // VERIFIED</span>
                  <span>VAPT-26-FIRAHS</span>
                </div>
              </div>

              {/* 6. Bottom Verification Tray (Barcode + QR) */}
              <div
                className="w-full rounded-lg p-2.5 bg-gradient-to-b from-[#171b1e] to-[#0e1114] border border-[#2a2f35] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),inset_0_-2px_4px_rgba(0,0,0,0.85)] flex items-center justify-between gap-3"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(90deg, rgba(255,255,255,0.018) 0px, rgba(255,255,255,0.018) 1px, transparent 1px, transparent 4px), linear-gradient(180deg, #171b1e 0%, #0e1114 100%)',
                }}
              >
                {/* Left: High-Contrast White Vertical Barcode + Caption */}
                <div className="flex flex-col justify-center min-w-0">
                  <div className="flex items-stretch gap-[1.5px] h-7">
                    {barcodeWidths.map((w, i) => (
                      <span
                        key={i}
                        className="bg-white inline-block h-full rounded-[0.5px]"
                        style={{ width: `${w}px` }}
                      />
                    ))}
                  </div>
                  <span className="mt-1.5 text-[8.5px] font-mono text-[#8b9299] tracking-[0.14em] truncate">
                    IU-CSE-26 // MR.M33K-FIRAHS
                  </span>
                </div>

                {/* Right: Square Dark-Inset Frame with Neon Lime-Green QR Code SVG */}
                <div className="w-12 h-12 shrink-0 rounded bg-[#07090a] border border-[#252b30] shadow-[inset_0_2px_4px_rgba(0,0,0,0.92),0_1px_0_rgba(255,255,255,0.05)] p-1.5 flex items-center justify-center">
                  <svg
                    viewBox="0 0 21 21"
                    className="w-full h-full drop-shadow-[0_0_4px_rgba(184,255,44,0.35)]"
                    shapeRendering="crispEdges"
                    aria-label="Security Clearance QR Code"
                  >
                    {/* Top-Left Finder */}
                    <path
                      fill="#b8ff2c"
                      d="M0 0h7v7H0zM1 1v5h5V1zM2 2h3v3H2z"
                      fillRule="evenodd"
                    />
                    {/* Top-Right Finder */}
                    <path
                      fill="#b8ff2c"
                      d="M14 0h7v7h-7zM15 1v5h5V1zM16 2h3v3h-3z"
                      fillRule="evenodd"
                    />
                    {/* Bottom-Left Finder */}
                    <path
                      fill="#b8ff2c"
                      d="M0 14h7v7H0zM1 15v5h5v-5zM2 16h3v3H2z"
                      fillRule="evenodd"
                    />
                    {/* Timing & Data Modules */}
                    <path
                      fill="#b8ff2c"
                      d="M8 0h2v1H8zM11 0h2v2h-2zM9 2h2v2H9zM8 5h3v1H8zM12 4h1v3h-1zM0 8h2v2H0zM3 9h2v1H3zM6 8h1v3H6zM8 7h2v2H8zM11 8h2v2h-2zM14 8h3v1h-3zM18 8h3v2h-3zM15 10h2v2h-2zM19 11h2v2h-2zM1 11h3v2H1zM5 12h3v1H5zM9 11h3v2H9zM13 12h2v2h-2zM8 14h2v2H8zM11 15h3v1h-3zM15 14h2v3h-2zM18 14h3v2h-3zM8 17h1v4H8zM10 18h3v3h-3zM14 18h2v2h-2zM17 17h2v2h-2zM19 19h2v2h-2z"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function About({ profile: customProfile }: { profile?: any } = {}) {
  const activeProfile = customProfile || profile;
  const descriptionParagraphs = Array.isArray(activeProfile.about?.description)
    ? activeProfile.about.description
    : [activeProfile.about?.description || ''];

  return (
    <section
      id="about"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-10 lg:pb-8 bg-[#080909] relative flex flex-col justify-start scroll-mt-16 overflow-x-hidden"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">
        
        {/* Content Layout — items-start aligns the right Profile Card with the About Me header on desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-start">
          
          {/* Main Story (8 Cols) */}
          <div className="lg:col-span-8 space-y-2.5 lg:space-y-3">
            {/* Section Header */}
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
                <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                  GET TO KNOW ME
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                {activeProfile.about?.heading || 'ABOUT ME'}
              </h2>
              <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium">
                {activeProfile.about?.subheading || 'Curious About Security. Passionate About Building.'}
              </p>
            </div>

            <div className="space-y-2 lg:space-y-2.5 text-[#C5C5C5] text-xs sm:text-[13px] xl:text-sm leading-relaxed pt-0.5">
              {descriptionParagraphs.map((para: string, idx: number) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Personal Working Philosophy */}
            <div className="border-l-2 border-[#D7FF00] bg-[#111313] px-4 py-2.5 rounded-r-md">
              <span className="text-[10px] font-mono uppercase text-[#A5A5A5] tracking-widest block mb-0.5">
                Personal Philosophy
              </span>
              <blockquote className="text-sm sm:text-base font-bold text-white italic tracking-wide">
                &ldquo;{activeProfile.about?.philosophy || 'Break it. Understand it. Secure it. Share it.'}&rdquo;
              </blockquote>
            </div>

            {/* Key Quick Badges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-[#111313] border border-[#303030] rounded p-2 sm:p-2.5 text-center">
                <Terminal size={16} className="text-[#D7FF00] mx-auto mb-1" />
                <div className="text-white font-bold text-xs sm:text-sm">Top 3%</div>
                <div className="text-[10px] text-[#A5A5A5]">TryHackMe Global</div>
              </div>
              <div className="bg-[#111313] border border-[#303030] rounded p-2 sm:p-2.5 text-center">
                <ShieldCheck size={16} className="text-[#D7FF00] mx-auto mb-1" />
                <div className="text-white font-bold text-xs sm:text-sm">VAPT Team</div>
                <div className="text-[10px] text-[#A5A5A5]">CyberBangla Top Batch</div>
              </div>
              <div className="bg-[#111313] border border-[#303030] rounded p-2 sm:p-2.5 text-center">
                <Award size={16} className="text-[#D7FF00] mx-auto mb-1" />
                <div className="text-white font-bold text-xs sm:text-sm">IUCSC Exec</div>
                <div className="text-[10px] text-[#A5A5A5]">Press Secretary</div>
              </div>
              <div className="bg-[#111313] border border-[#303030] rounded p-2 sm:p-2.5 text-center">
                <span className="text-xs sm:text-sm text-[#D7FF00] font-mono block font-bold">3.47</span>
                <div className="text-white font-bold text-xs sm:text-sm">B.Sc. CSE</div>
                <div className="text-[10px] text-[#A5A5A5]">IU Kushtia</div>
              </div>
            </div>
          </div>

          {/* Sidebar / Identity Card (4 Cols) - Upgraded Cyber Terminal 3D Motion Edition */}
          <div className="lg:col-span-4 w-full">
            <ProfileCard activeProfile={activeProfile} />
          </div>

        </div>

      </div>
    </section>
  );
}
