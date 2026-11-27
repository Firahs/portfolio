'use client';

import { useState } from 'react';
import {
  Shield,
  Wrench,
  Code2,
  Server,
  Search,
  Cpu,
  ChevronRight,
  MoreHorizontal,
  ChevronDown,
  Sparkles,
} from 'lucide-react';
import {
  skillCategories as initialCategories,
  defaultSkillMatrixProfiles,
  defaultSkillsetSettings,
  SkillCategory,
  SkillMatrixProfile,
  SkillsetSettings,
} from '../data/skills';

function GradientMeter({
  value,
  heightClass = 'h-1.5',
}: {
  value: number;
  heightClass?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      className={`w-full ${heightClass} bg-[#181A1A] rounded-full overflow-hidden border border-[#252828]/60 relative`}
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full overflow-hidden rounded-full transition-all duration-500 ease-out"
        style={{ width: `${clamped}%` }}
      >
        <div
          className="h-full"
          style={{
            width: clamped > 0 ? `${(100 / clamped) * 100}%` : '100%',
            background:
              'linear-gradient(to right, #22c55e 0%, #eab308 45%, #f97316 70%, #dc2626 88%, #991b1b 100%)',
          }}
        />
      </div>
    </div>
  );
}

// Brand SVG icons for Core Technologies
const TECH_ICONS: Record<string, { color: string; svg: React.ReactNode }> = {
  python: {
    color: '#3776AB',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 6 4.3 6 4.3v2.8h6.1v.9H3.7S2 7.7 2 12c0 4.2 1.5 4.1 1.5 4.1h2.2v-2.3c0-2.3 2-2.3 2-2.3h6.2c1.9 0 1.9-1.9 1.9-1.9V4.3S14.2 2 12 2zm-1.8 1.9c.5 0 .9.4.9.9 0 .5-.4.9-.9.9s-.9-.4-.9-.9c0-.5.4-.9.9-.9zM12 22c5.52 0 6-2.3 6-2.3v-2.8h-6.1v-.9h8.4s1.7.3 1.7-4c0-4.2-1.5-4.1-1.5-4.1h-2.2v2.3c0 2.3-2 2.3-2 2.3H10.1c-1.9 0-1.9 1.9-1.9 1.9v5.3s-.4 2.3 3.8 2.3zm1.8-1.9c-.5 0-.9-.4-.9-.9 0-.5.4-.9.9-.9s.9.4.9.9c0 .5-.4.9-.9.9z" />
      </svg>
    ),
  },
  linux: {
    color: '#FCC624',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.002 0c-3.13 0-5.67 2.54-5.67 5.67 0 1.25.41 2.4 1.1 3.33-.21.73-.34 1.51-.37 2.32-.82.38-1.57.94-2.18 1.65-.93 1.08-1.46 2.45-1.46 3.9 0 2.06 1.05 3.9 2.67 5.01 1.06.73 2.33 1.15 3.69 1.15.54 0 1.06-.07 1.56-.2.43.19.89.3 1.37.3.49 0 .96-.11 1.39-.31.5.13 1.03.2 1.57.2 1.36 0 2.63-.42 3.69-1.15 1.62-1.11 2.67-2.95 2.67-5.01 0-1.45-.53-2.82-1.46-3.9-.61-.71-1.36-1.27-2.18-1.65-.03-.81-.16-1.59-.37-2.32.69-.93 1.1-2.08 1.1-3.33C17.672 2.54 15.132 0 12.002 0z" />
      </svg>
    ),
  },
  docker: {
    color: '#2496ED',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954-5.43h2.118a.186.186 0 00.186-.186V3.574a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m0 2.716h2.118a.187.187 0 00.186-.186V6.29a.186.186 0 00-.186-.185h-2.118a.185.185 0 00-.185.185v1.887c0 .102.082.186.185.186m-2.93 0h2.12a.186.186 0 00.184-.186V6.29a.185.185 0 00-.185-.185H8.1a.185.185 0 00-.185.185v1.887c0 .102.083.186.185.186m-2.964 0h2.119a.186.186 0 00.185-.186V6.29a.185.185 0 00-.185-.185H5.136a.186.186 0 00-.186.185v1.887c0 .102.084.186.186.186m5.893 2.715h2.118a.186.186 0 00.186-.186V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.929 0h2.119a.185.185 0 00.185-.186V9.006a.185.185 0 00-.185-.186H8.1a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.964 0h2.119a.186.186 0 00.185-.186V9.006a.185.185 0 00-.185-.186H5.136a.186.186 0 00-.186.185v1.888c0 .102.084.185.186.185m-2.928 0h2.119a.185.185 0 00.185-.186V9.006a.185.185 0 00-.185-.186H2.208a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185M23.99 12.02c-.102-.93-.85-1.637-1.748-1.747-.56-.068-1.12.11-1.542.482-.09-.04-.182-.075-.275-.106l-.41-.137c-.77-.257-1.614-.08-2.215.467-.324.296-.547.697-.624 1.144a.27.27 0 01-.264.22h-13.8c-.37 0-.71.186-.912.497-.33.51-.303 1.18.067 1.662.628.816 1.48 1.464 2.476 1.887 1.25.53 2.6.797 3.99.792 5.093 0 9.77-3.082 11.53-7.61.124-.316.327-.58.583-.762.696-.49 1.62-.43 2.25.14.382.348.572.847.514 1.354" />
      </svg>
    ),
  },
  'burp suite': {
    color: '#FF6633',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 7v10l10 5 10-5V7L12 2zm0 2.8l7 3.5v7.4l-7 3.5-7-3.5v-7.4l7-3.5zM11 8v4h2V8h-2zm0 6v2h2v-2h-2z" />
      </svg>
    ),
  },
  nmap: {
    color: '#00AEF0',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" fill="none" />
        <line x1="12" y1="12" x2="18" y2="6" stroke="currentColor" strokeWidth="2" />
        <circle cx="12" cy="12" r="2" fill="currentColor" />
      </svg>
    ),
  },
  metasploit: {
    color: '#2596CD',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L1 7v10l11 5 11-5V7L12 2zm0 2.2l8.8 4v7.6L12 19.8 3.2 15.8V8.2L12 4.2zM8 9l4 4 4-4H8z" />
      </svg>
    ),
  },
  wireshark: {
    color: '#1679A7',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
      </svg>
    ),
  },
  git: {
    color: '#F05032',
    svg: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M2.6 10.59L10.6 2.6a2.6 2.6 0 013.67 0l7.13 7.13a2.6 2.6 0 010 3.67l-7.99 8a2.6 2.6 0 01-3.67 0L2.6 14.26a2.6 2.6 0 010-3.67zM8.5 12a1.75 1.75 0 101.75 1.75V11.5a1.75 1.75 0 10-1.75 0v2.25z" />
      </svg>
    ),
  },
};

// Additional technologies for "+ More" expandable drawer
const ADDITIONAL_TOOLS = [
  { name: 'Nuclei', category: 'Vulnerability Scanning', color: '#D7FF00' },
  { name: 'FFUF', category: 'Web Fuzzing & Recon', color: '#38BDF8' },
  { name: 'SQLmap', category: 'Automated SQL Injection', color: '#EF4444' },
  { name: 'Autopsy', category: 'Digital Forensics', color: '#A855F7' },
  { name: 'Volatility', category: 'Memory Dump Analysis', color: '#10B981' },
  { name: 'Tenable Nessus', category: 'Compliance & Auditing', color: '#0EA5E9' },
  { name: 'Suricata', category: 'Network IDS/IPS', color: '#F59E0B' },
  { name: 'LinPEAS', category: 'Privilege Escalation', color: '#EC4899' },
];

export default function Skillset({
  skills: customSkills,
  skillMatrixProfiles: customProfiles,
  settings: customSettings,
  techStack: customTech,
  currentlyExploring: customExploring,
}: {
  skills?: SkillCategory[];
  skillMatrixProfiles?: SkillMatrixProfile[];
  settings?: SkillsetSettings;
  techStack?: any[];
  currentlyExploring?: string[];
} = {}) {
  // Resolve data
  const categories: SkillCategory[] = customSkills && customSkills.length > 0 ? customSkills : initialCategories;
  const profiles: SkillMatrixProfile[] = customProfiles && customProfiles.length > 0 ? customProfiles : defaultSkillMatrixProfiles;
  const settings: SkillsetSettings = customSettings || defaultSkillsetSettings;

  // Selected Profile for Skill Matrix Radar Chart
  const [selectedProfileId, setSelectedProfileId] = useState<string>(
    settings.defaultProfileId || (profiles[0] ? profiles[0].id : 'foundational')
  );

  // Expand "+ More" tech stack
  const [showMoreTech, setShowMoreTech] = useState(false);

  // Active profile metrics
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) || profiles[0] || defaultSkillMatrixProfiles[0];
  const metrics = activeProfile ? activeProfile.metrics : [];

  // Helper for Category Icons in Right Column
  const getDomainIcon = (icon?: string, id?: string) => {
    const key = (icon || id || '').toLowerCase();
    if (key.includes('tool') || key.includes('wrench')) return <Wrench size={15} className="text-[#D7FF00]" />;
    if (key.includes('code') || key.includes('program')) return <Code2 size={15} className="text-[#D7FF00]" />;
    if (key.includes('server') || key.includes('infra')) return <Server size={15} className="text-[#D7FF00]" />;
    if (key.includes('search') || key.includes('forensic')) return <Search size={15} className="text-[#D7FF00]" />;
    return <Shield size={15} className="text-[#D7FF00]" />;
  };

  // 8 Primary Technologies requested
  const coreTechNames = ['Python', 'Linux', 'Docker', 'Burp Suite', 'Nmap', 'Metasploit', 'Wireshark', 'Git'];
  const displayTechList = customTech && customTech.length > 0 ? customTech : coreTechNames.map((name, idx) => ({
    name,
    tag: 'Core Security Tool',
    order_index: idx,
  }));

  // Exploring items
  const exploringList = customExploring && customExploring.length > 0 ? customExploring : [
    'Agentic AI Security',
    'MCP Security',
    'A2A Protocol Security',
    'Security Automation',
  ];

  // SVG Radar Chart Math Parameters
  const cx = 175;
  const cy = 142;
  const maxR = 104;
  const numAxes = metrics.length || 6;
  const gridLevels = [0.25, 0.5, 0.75, 1.0];

  // Helper to compute (x, y) coordinates for angle index and normalized radius [0..1]
  const getCoordinates = (index: number, normalizedRadius: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / numAxes;
    const r = maxR * Math.max(0, Math.min(1, normalizedRadius));
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      angle,
    };
  };

  // Polygon points string for the active metrics
  const polygonPoints = metrics
    .map((m, idx) => {
      const { x, y } = getCoordinates(idx, m.value / 100);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <section
      id="skillset"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-10 lg:pt-4 lg:pb-3 bg-[#080909] relative flex flex-col justify-start scroll-mt-16 border-t border-[#1F2222]"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 flex flex-col justify-start">

        {/* ================= 1. PAGE HEADER ================= */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-3 lg:mb-2.5">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                TECHNICAL EXPERTISE
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-[28px] xl:text-[32px] font-extrabold text-white tracking-tight leading-tight">
              SKILLSET &amp; TECH STACK
            </h2>
            <p className="text-[#9CA3AF] text-xs sm:text-[13px] mt-0.5 font-medium">
              Core cybersecurity skills, practical tools, and focused expertise.
            </p>
          </div>

          {/* Active Profile Status Badge */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-lg bg-[#111313] border border-[#222525] text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00] animate-pulse" />
            <span className="text-[#8F9499]">PROFILE:</span>
            <span className="text-white font-bold">{activeProfile.name}</span>
          </div>
        </div>

        {/* ================= 2. MAIN CONTENT — TWO COLUMNS ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start mb-2">

          {/* ---------- LEFT COLUMN: SKILL MATRIX (Radar Chart + Profiles + Proficiency Bars) ---------- */}
          {settings.matrixEnabled && (
            <div className="lg:col-span-7 bg-[#111313] border border-[#222525] rounded-xl p-3 sm:p-3.5 flex flex-col hover:border-[#2E3333] transition-colors overflow-hidden">
              <div>
                {/* Column Header & Profile Tabs */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-2 mb-2 border-b border-[#1E2020]">
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-[13px] font-extrabold text-white font-mono tracking-wider uppercase flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#D7FF00] shrink-0" />
                      <span className="truncate">SKILL PROFICIENCY MATRIX</span>
                    </h3>
                    <p className="text-[10px] font-mono text-[#777777] mt-0.5 truncate">
                      Select a role profile to update chart vectors
                    </p>
                  </div>

                  {/* 4 Selectable Profile Tabs — Single Row Scrollable on Mobile, Fit Inside Card on Desktop */}
                  <div className="flex flex-nowrap items-center gap-0.5 p-0.5 bg-[#0A0B0B] border border-[#222525] rounded-lg shrink-0 max-w-full overflow-x-auto no-scrollbar">
                    {profiles.map((profile) => {
                      const isActive = profile.id === selectedProfileId;
                      return (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => setSelectedProfileId(profile.id)}
                          className={`px-1.5 xl:px-2 py-1 rounded text-[9.5px] xl:text-[10.5px] font-mono font-semibold whitespace-nowrap transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_10px_rgba(215,255,0,0.3)]'
                              : 'text-[#888888] hover:text-white hover:bg-[#161818]'
                          }`}
                        >
                          {profile.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subtitle / Role Overview */}
                {activeProfile.description && (
                  <div className="mb-1.5 px-2.5 py-1 rounded bg-[#0A0B0B] border border-[#1E2020] flex items-center justify-between text-[10px] font-mono text-[#8F9499]">
                    <span className="truncate">{activeProfile.description}</span>
                    <span className="text-[#D7FF00] font-bold shrink-0 ml-2">● Dynamic Evaluation</span>
                  </div>
                )}

                {/* Radar Chart & Side-by-Side Proficiency Bars */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">

                  {/* SVG Radar Chart (7 cols on desktop) */}
                  <div className="md:col-span-7 flex justify-center items-center select-none overflow-visible px-2 sm:px-0">
                    <svg
                      viewBox="0 0 350 284"
                      className="w-full max-w-[250px] sm:max-w-[310px] lg:max-w-[320px] xl:max-w-[350px] h-auto overflow-visible mx-auto"
                    >
                      {/* Background Hexagonal Grid Rings */}
                      {gridLevels.map((level, lIdx) => {
                        const ringPoints = Array.from({ length: numAxes }, (_, i) => {
                          const { x, y } = getCoordinates(i, level);
                          return `${x.toFixed(1)},${y.toFixed(1)}`;
                        }).join(' ');

                        return (
                          <polygon
                            key={lIdx}
                            points={ringPoints}
                            fill="none"
                            stroke={level === 1.0 ? '#303434' : '#1C1F1F'}
                            strokeWidth={level === 1.0 ? '1.2' : '0.8'}
                            strokeDasharray={level < 1.0 ? '2 2' : undefined}
                          />
                        );
                      })}

                      {/* Radial Axis Spokes from center to outer ring */}
                      {Array.from({ length: numAxes }, (_, i) => {
                        const { x, y } = getCoordinates(i, 1.0);
                        return (
                          <line
                            key={i}
                            x1={cx}
                            y1={cy}
                            x2={x}
                            y2={y}
                            stroke="#252828"
                            strokeWidth="1"
                          />
                        );
                      })}

                      {/* Data Polygon */}
                      <polygon
                        points={polygonPoints}
                        fill="#D7FF00"
                        fillOpacity="0.16"
                        stroke="#D7FF00"
                        strokeWidth="2"
                        className="transition-all duration-500 ease-out"
                      />

                      {/* Vertex Dots */}
                      {metrics.map((m, i) => {
                        const { x, y } = getCoordinates(i, m.value / 100);
                        return (
                          <g key={i} className="transition-all duration-500 ease-out">
                            <circle
                              cx={x}
                              cy={y}
                              r="3.5"
                              fill="#D7FF00"
                              stroke="#080909"
                              strokeWidth="1.5"
                              className="filter drop-shadow-[0_0_4px_rgba(215,255,0,0.8)]"
                            />
                          </g>
                        );
                      })}

                      {/* Axis Labels positioned around perimeter */}
                      {metrics.map((m, i) => {
                        const { angle } = getCoordinates(i, 1.0);
                        const labelR = maxR + 18;
                        const lx = cx + labelR * Math.cos(angle);
                        const ly = cy + labelR * Math.sin(angle);

                        // Alignment adjustments
                        const cos = Math.cos(angle);
                        const sin = Math.sin(angle);
                        let textAnchor: 'middle' | 'start' | 'end' = 'middle';
                        if (cos > 0.25) textAnchor = 'start';
                        else if (cos < -0.25) textAnchor = 'end';

                        let dy = '0.35em';
                        if (sin < -0.7) dy = '-0.3em';
                        else if (sin > 0.7) dy = '0.9em';

                        const shortLabel = m.label === 'Vulnerability Assessment'
                          ? 'Vuln Assess.'
                          : m.label === 'Incident Response'
                          ? 'Incident Resp.'
                          : m.label;

                        return (
                          <text
                            key={i}
                            x={lx}
                            y={ly}
                            dy={dy}
                            textAnchor={textAnchor}
                            className="fill-[#A5A5A5] font-mono text-[9px] font-medium"
                          >
                            {shortLabel}
                            <tspan className="fill-[#D7FF00] font-bold"> {m.value}%</tspan>
                          </text>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Compact Proficiency Progress Bars (5 cols on desktop) */}
                  <div className="md:col-span-5 flex flex-col justify-center space-y-1.5 pt-2 md:pt-0 md:pl-2.5 md:border-l border-[#1E2020]">
                    <div className="text-[10px] font-mono text-[#777777] uppercase tracking-wider mb-0.5">
                      PROFICIENCY BREAKDOWN
                    </div>
                    {metrics.map((metric) => (
                      <div key={metric.label} className="space-y-0.5">
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="text-[#D0D4D4] font-medium truncate pr-2 text-[11px]">
                            {metric.label}
                          </span>
                          <span className="text-[#D7FF00] font-bold text-[11px]">
                            {metric.value}%
                          </span>
                        </div>
                        {/* Smooth Gradient Progress Bar */}
                        <GradientMeter value={metric.value} heightClass="h-1.5" />
                      </div>
                    ))}
                  </div>

                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className="mt-2 pt-2 border-t border-[#1E2020] flex items-center justify-between text-[10px] font-mono text-[#777777]">
                <span>Matrix Profile: <span className="text-white font-bold">{activeProfile.roleTitle || activeProfile.name}</span></span>
                <span className="text-[#D7FF00]/80">Interactive Hexagonal Vectors</span>
              </div>
            </div>
          )}

          {/* ---------- RIGHT COLUMN: SKILL DOMAINS (5 Clean Horizontal Rows) ---------- */}
          {settings.domainsEnabled && (
            <div className="lg:col-span-5 bg-[#111313] border border-[#222525] rounded-xl p-3 sm:p-3.5 flex flex-col hover:border-[#2E3333] transition-colors">
              <div>
                {/* Column Header */}
                <div className="flex items-center justify-between pb-1.5 mb-2 border-b border-[#1E2020]">
                  <div>
                    <h3 className="text-xs sm:text-[13px] font-extrabold text-white font-mono tracking-wider uppercase flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#D7FF00]" />
                      FOCUSED SECURITY DOMAINS
                    </h3>
                    <p className="text-[10px] font-mono text-[#777777] mt-0.5">
                      Practical disciplines &amp; verified competencies
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-[#D7FF00] px-2 py-0.5 rounded bg-[#D7FF00]/10 border border-[#D7FF00]/30 font-bold">
                    5 DOMAINS
                  </span>
                </div>

                {/* 5 Clean Horizontal Rows */}
                <div className="space-y-1.5">
                  {categories.slice(0, 5).map((category, idx) => {
                    const proficiency = category.proficiency ?? (92 - idx * 2.5);

                    return (
                      <div
                        key={category.id || idx}
                        className="bg-[#0A0B0B] border border-[#222525] hover:border-[#D7FF00]/40 rounded-lg py-1.5 px-2.5 sm:py-2 sm:px-3 transition-all duration-200 group"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          
                          {/* Left: Icon Container */}
                          <div className="w-6 h-6 rounded-md bg-[#111313] border border-[#282B2B] flex items-center justify-center flex-shrink-0 group-hover:border-[#D7FF00]/50 transition-colors mt-0.5">
                            {getDomainIcon(category.icon, category.id)}
                          </div>

                          {/* Center: Category Name + Short Description */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-xs font-bold text-white group-hover:text-[#D7FF00] transition-colors truncate">
                                {category.name}
                              </h4>
                              {/* Subtle Proficiency Indicator */}
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="text-[10px] font-mono font-bold text-[#D7FF00]">
                                  {proficiency}%
                                </span>
                              </div>
                            </div>

                            {/* Short Description */}
                            <p className="text-[10px] text-[#8F9499] line-clamp-1 leading-tight">
                              {category.description}
                            </p>

                            {/* Smooth Gradient Progress Bar */}
                            <div className="mt-1">
                              <GradientMeter value={proficiency} heightClass="h-1" />
                            </div>
                          </div>

                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Card Footer */}
              <div className="mt-2 pt-2 border-t border-[#1E2020] flex items-center justify-between text-[10px] font-mono text-[#777777]">
                <span>Status: <span className="text-emerald-400 font-semibold">Active Industry Practice</span></span>
                <span className="text-[#888888]">100% Practical</span>
              </div>
            </div>
          )}

        </div>

        {/* ================= 3. TECH STACK (Compact Horizontal Section) ================= */}
        {settings.techStackEnabled && (
          <div className="bg-[#111313] border border-[#222525] rounded-xl py-1.5 px-3.5 sm:px-4 mb-1.5 hover:border-[#2E3333] transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1 mb-1.5 border-b border-[#1E2020]">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-[#D7FF00]" />
                <h3 className="text-xs sm:text-[13px] font-extrabold text-white font-mono tracking-wider uppercase">
                  CORE TECH STACK
                </h3>
                <span className="text-[10px] font-mono text-[#777777]">
                  Primary Verified Engineering Tooling
                </span>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <span className="text-[10px] font-mono text-[#888888]">
                  Showing <span className="text-white font-bold">8</span> Primary
                </span>
                <button
                  type="button"
                  onClick={() => setShowMoreTech(!showMoreTech)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0A0B0B] border border-[#252828] hover:border-[#D7FF00]/50 text-[#D7FF00] hover:text-white font-mono text-[10px] transition-all cursor-pointer"
                >
                  <MoreHorizontal size={12} />
                  <span>{showMoreTech ? 'Collapse' : '+ More Tools'}</span>
                </button>
              </div>
            </div>

            {/* 8 Primary Technologies in a clean horizontal flex row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
              {displayTechList.slice(0, 8).map((tech: any) => {
                const key = (tech.name || '').toLowerCase();
                const iconInfo = TECH_ICONS[key] || {
                  color: tech.color || '#D7FF00',
                  svg: (
                    <span className="w-4 h-4 flex items-center justify-center font-mono font-bold text-[10px] text-[#D7FF00]">
                      {(tech.name || 'TS').slice(0, 2).toUpperCase()}
                    </span>
                  ),
                };

                return (
                  <div
                    key={tech.name}
                    className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-[#0A0B0B] border border-[#222525] hover:border-[#D7FF00]/50 transition-all duration-200 group cursor-default"
                  >
                    <span
                      className="flex-shrink-0 transition-transform group-hover:scale-110"
                      style={{ color: iconInfo.color }}
                    >
                      {iconInfo.svg}
                    </span>
                    <span className="text-xs font-semibold text-white group-hover:text-[#D7FF00] transition-colors truncate">
                      {tech.name}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Expandable "+ More" Tooling Tray */}
            {showMoreTech && (
              <div className="mt-3 pt-3 border-t border-[#1C1F1F] animate-fadeIn">
                <div className="text-[10px] font-mono text-[#777777] uppercase tracking-wider mb-2">
                  ADDITIONAL VERIFIED SECURITY TOOLING
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                  {ADDITIONAL_TOOLS.map((tool) => (
                    <div
                      key={tool.name}
                      className="flex flex-col justify-between p-2 rounded bg-[#0A0B0B] border border-[#222525] hover:border-[#D7FF00]/40 transition-colors"
                    >
                      <span className="text-xs font-bold text-[#E5E7EB] font-mono truncate">
                        {tool.name}
                      </span>
                      <span className="text-[9px] font-mono text-[#888888] truncate mt-0.5">
                        {tool.category}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= 4. CURRENTLY EXPLORING (Simple Horizontal Section) ================= */}
        {settings.exploringEnabled && (
          <div className="bg-[#0C0D0D] border border-[#1F2222] rounded-xl px-3.5 sm:px-4 py-1.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="flex items-center gap-2 shrink-0">
              <Cpu size={13} className="text-[#D7FF00]" />
              <span className="text-[11px] font-mono font-bold text-white tracking-wider uppercase">
                CURRENTLY EXPLORING // ACTIVE R&amp;D:
              </span>
            </div>

            {/* 4 Minimal Cyber Topics */}
            <div className="flex flex-wrap items-center gap-1.5">
              {exploringList.map((item: string) => (
                <div
                  key={item}
                  className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#111313] border border-[#252828] hover:border-[#D7FF00]/40 transition-colors text-[11px] font-mono text-[#D0D4D4] hover:text-white"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00] shadow-[0_0_4px_rgba(215,255,0,0.8)]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
