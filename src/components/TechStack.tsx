'use client';

import { ArrowRight, MoreHorizontal } from 'lucide-react';

interface TechItem {
  name: string;
  badge: string;
  color: string;
  svgIcon: React.ReactNode;
}

const techItems: TechItem[] = [
  {
    name: 'Python',
    badge: 'PY',
    color: '#3776AB',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 6 4.3 6 4.3v2.8h6.1v.9H3.7S2 7.7 2 12c0 4.2 1.5 4.1 1.5 4.1h2.2v-2.3c0-2.3 2-2.3 2-2.3h6.2c1.9 0 1.9-1.9 1.9-1.9V4.3S14.2 2 12 2zm-1.8 1.9c.5 0 .9.4.9.9 0 .5-.4.9-.9.9s-.9-.4-.9-.9c0-.5.4-.9.9-.9zM12 22c5.52 0 6-2.3 6-2.3v-2.8h-6.1v-.9h8.4s1.7.3 1.7-4c0-4.2-1.5-4.1-1.5-4.1h-2.2v2.3c0 2.3-2 2.3-2 2.3H10.1c-1.9 0-1.9 1.9-1.9 1.9v5.3s-.4 2.3 3.8 2.3zm1.8-1.9c-.5 0-.9-.4-.9-.9 0-.5.4-.9.9-.9s.9.4.9.9c0 .5-.4.9-.9.9z" />
      </svg>
    ),
  },
  {
    name: 'Docker',
    badge: 'DKR',
    color: '#2496ED',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.186.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.186.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.186.186.186m5.893 2.715h2.118a.186.186 0 00.186-.186V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.929 0h2.119a.185.185 0 00.185-.186V9.006a.185.185 0 00-.185-.186H8.1a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.186.186 0 00.185-.186V9.006a.185.185 0 00-.185-.186H5.136a.186.186 0 00-.186.185v1.888c0 .102.084.185.186.185m-2.928 0h2.119a.185.185 0 00.185-.186V9.006a.185.185 0 00-.185-.186H2.208a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185M23.99 12.02c-.102-.93-.85-1.637-1.748-1.747-.56-.068-1.12.11-1.542.482-.09-.04-.182-.075-.275-.106l-.41-.137c-.77-.257-1.614-.08-2.215.467-.324.296-.547.697-.624 1.144a.27.27 0 01-.264.22h-13.8c-.37 0-.71.186-.912.497-.33.51-.303 1.18.067 1.662.628.816 1.48 1.464 2.476 1.887 1.25.53 2.6.797 3.99.792 5.093 0 9.77-3.082 11.53-7.61.124-.316.327-.58.583-.762.696-.49 1.62-.43 2.25.14.382.348.572.847.514 1.354" />
      </svg>
    ),
  },
  {
    name: 'Linux',
    badge: 'TUX',
    color: '#FCC624',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.002 0c-3.13 0-5.67 2.54-5.67 5.67 0 1.25.41 2.4 1.1 3.33-.21.73-.34 1.51-.37 2.32-.82.38-1.57.94-2.18 1.65-.93 1.08-1.46 2.45-1.46 3.9 0 2.06 1.05 3.9 2.67 5.01 1.06.73 2.33 1.15 3.69 1.15.54 0 1.06-.07 1.56-.2.43.19.89.3 1.37.3.49 0 .96-.11 1.39-.31.5.13 1.03.2 1.57.2 1.36 0 2.63-.42 3.69-1.15 1.62-1.11 2.67-2.95 2.67-5.01 0-1.45-.53-2.82-1.46-3.9-.61-.71-1.36-1.27-2.18-1.65-.03-.81-.16-1.59-.37-2.32.69-.93 1.1-2.08 1.1-3.33C17.672 2.54 15.132 0 12.002 0z" />
      </svg>
    ),
  },
  {
    name: 'Burp Suite',
    badge: 'BURP',
    color: '#FF6633',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8l7 3.5v7.4l-7 3.5-7-3.5v-7.4l7-3.5zM11 8v4h2V8h-2zm0 6v2h2v-2h-2z" />
      </svg>
    ),
  },
  {
    name: 'Nmap',
    badge: 'NMAP',
    color: '#00AEF0',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="12" y1="12" x2="18" y2="6" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: 'Metasploit',
    badge: 'MSF',
    color: '#2596CD',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L1 7v10l11 5 11-5V7L12 2zm0 2.2l8.8 4v7.6L12 19.8 3.2 15.8V8.2L12 4.2zM8 9l4 4 4-4H8z" />
      </svg>
    ),
  },
  {
    name: 'Wireshark',
    badge: 'WS',
    color: '#1679A7',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
      </svg>
    ),
  },
  {
    name: 'Git',
    badge: 'GIT',
    color: '#F05032',
    svgIcon: (
      <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2.6 10.59L10.6 2.6a2.6 2.6 0 013.67 0l7.13 7.13a2.6 2.6 0 010 3.67l-7.99 8a2.6 2.6 0 01-3.67 0L2.6 14.26a2.6 2.6 0 010-3.67zM8.5 12a1.75 1.75 0 101.75 1.75V11.5a1.75 1.75 0 10-1.75 0v2.25z" />
      </svg>
    ),
  },
];

const exploringItems = [
  'Agentic AI Security',
  'MCP Security Framework',
  'A2A Protocol Security',
  'Security Automation',
];

export default function TechStack({
  className = '',
  customTech,
  customExploring,
}: {
  className?: string;
  customTech?: any[];
  customExploring?: string[];
}) {
  const displayExploring = customExploring && customExploring.length > 0 ? customExploring : exploringItems;
  const displayTech = customTech && customTech.length > 0 ? customTech.map((t) => {
    // Find matching icon or default
    const found = techItems.find((ti) => ti.name.toLowerCase() === t.name.toLowerCase());
    return {
      name: t.name,
      color: t.color || found?.color || '#D7FF00',
      svgIcon: found?.svgIcon || (
        <span className="w-5 h-5 flex items-center justify-center font-mono font-bold text-[10px]">
          {t.name.slice(0, 2).toUpperCase()}
        </span>
      ),
    };
  }) : techItems;
  return (
    <div className={`bg-[#0c0d0d] border border-[#303030] rounded-lg p-3 sm:p-4 hover:border-[#D7FF00]/40 transition-colors ${className}`}>
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 lg:gap-6">
        
        {/* ================= LEFT — TECH STACK ================= */}
        <div className="w-full lg:w-[70%]">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
            <h3 className="text-white font-extrabold text-xs tracking-[0.2em] uppercase font-mono">
              TECH STACK
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {displayTech.map((tech) => (
              <div
                key={tech.name}
                className="flex items-center gap-2 bg-[#111313] border border-[#303030] rounded px-2.5 py-1.5 hover:border-[#D7FF00] hover:shadow-[0_0_12px_rgba(215,255,0,0.2)] transition-all duration-200 cursor-default group"
              >
                <span
                  className="flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ color: tech.color }}
                >
                  {tech.svgIcon}
                </span>
                <span className="text-white text-xs font-semibold tracking-wide">
                  {tech.name}
                </span>
              </div>
            ))}

            {/* + More Card */}
            <div className="flex items-center gap-1.5 bg-[#111313] border border-[#303030] rounded px-2.5 py-1.5 text-[#777777] hover:text-[#D7FF00] hover:border-[#D7FF00]/40 transition-colors cursor-default">
              <MoreHorizontal size={15} />
              <span className="text-xs font-mono">+ More</span>
            </div>
          </div>
        </div>

        {/* Vertical Divider for desktop */}
        <div className="hidden lg:block w-[1px] h-20 bg-[#303030] self-stretch" />

        {/* ================= RIGHT — CURRENTLY EXPLORING ================= */}
        <div className="w-full lg:w-[28%]">
          <div className="flex items-center gap-2 mb-2.5">
            <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
            <h3 className="text-white font-extrabold text-xs tracking-[0.2em] uppercase font-mono">
              CURRENTLY EXPLORING
            </h3>
          </div>

          <div className="space-y-1.5 font-mono text-xs">
            {displayExploring.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-[#A5A5A5] hover:text-white transition-colors group cursor-default"
              >
                <ArrowRight
                  size={13}
                  className="text-[#D7FF00] flex-shrink-0 group-hover:translate-x-1 transition-transform"
                  strokeWidth={2.5}
                />
                <span className="font-medium tracking-wide text-xs">{item}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
