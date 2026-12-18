'use client';

import { useState } from 'react';
import type { SkillCategory, SkillMatrixProfile, SkillsetSettings } from '@/data/skills';
import type { profile } from '@/data/profile';

// Older content can contain complete rows or an already-stringified object.
function label(value: unknown): string {
  if (typeof value === 'string') return value.trim() === '[object Object]' ? '' : value.trim();
  if (!value || typeof value !== 'object') return '';
  const row = value as Record<string, unknown>;
  return label(row.item ?? row.name ?? row.label ?? row.title ?? row.value);
}

const ADDITIONAL_TOOLS = [
  { name: 'Nuclei', category: 'Vulnerability Scanning' },
  { name: 'FFUF', category: 'Web Fuzzing & Recon' },
  { name: 'SQLmap', category: 'Automated SQL Injection' },
  { name: 'Autopsy', category: 'Digital Forensics' },
  { name: 'Volatility', category: 'Memory Dump Analysis' },
  { name: 'Tenable Nessus', category: 'Compliance & Auditing' },
  { name: 'Suricata', category: 'Network IDS/IPS' },
  { name: 'LinPEAS', category: 'Privilege Escalation' },
];

type Props = {
  skills: SkillCategory[];
  skillMatrixProfiles: SkillMatrixProfile[];
  settings: SkillsetSettings;
  techStack: typeof profile.techStack;
  currentlyExploring: unknown[];
};

export default function Skillset({
  skills,
  skillMatrixProfiles: profiles,
  settings,
  techStack,
  currentlyExploring,
}: Props) {
  const [selectedProfileId, setSelectedProfileId] = useState(settings.defaultProfileId);
  const activeProfile = profiles.find((p) => p.id === selectedProfileId) || profiles[0];
  const metrics = activeProfile?.metrics ?? [];
  const topics = currentlyExploring.map(label).filter(Boolean);
  const tools = techStack.filter((tool) => label(tool.name));
  const extra = ADDITIONAL_TOOLS.filter(
    (t) => !tools.some((tool) => label(tool.name).toLowerCase() === t.name.toLowerCase()),
  );
  const domains = skills.filter((skill) => label(skill.name));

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

  const hasContent =
    (settings.domainsEnabled && domains.length) ||
    (settings.matrixEnabled && activeProfile) ||
    (settings.techStackEnabled && tools.length) ||
    (settings.exploringEnabled && topics.length);
  return (
    <section id="skillset">
      <div className="frame">
        <h2>Skillset</h2>
        {!hasContent && <p>No skill profiles published yet.</p>}
        <div className="skillGrid">
          {settings.domainsEnabled && !!domains.length && (
            <div>
              {domains.map((domain) => (
                <details key={domain.id} className="entry">
                  <summary>
                    <strong>{label(domain.name)}</strong>
                    {domain.proficiency != null && <span className="date">{domain.proficiency}%</span>}
                  </summary>
                  <div className="details">
                    <p>{label(domain.description)}</p>
                    <p>{domain.skills?.map(label).filter(Boolean).join(' · ')}</p>
                  </div>
                </details>
              ))}
            </div>
          )}
          {settings.matrixEnabled && activeProfile && (
            <div className="matrix">
              <select
                aria-label="Skill matrix profile"
                value={activeProfile.id}
                onChange={(e) => setSelectedProfileId(e.target.value)}
              >
                {profiles.map((p) => (
                  <option value={p.id} key={p.id}>
                    {label(p.name)}
                  </option>
                ))}
              </select>
              {activeProfile.roleTitle && (
                <p>
                  <strong>{label(activeProfile.roleTitle)}</strong>
                </p>
              )}
              <p>{label(activeProfile.description)}</p>
              <div className="metrics">
                {metrics.length >= 3 && (
                  <svg viewBox="56 23 238 238" aria-hidden>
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
                      return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#252828" strokeWidth="1" />;
                    })}

                    {/* Data Polygon */}
                    <polygon
                      points={polygonPoints}
                      fill="var(--lime)"
                      fillOpacity="0.16"
                      stroke="var(--lime)"
                      strokeWidth="2"
                      className="transition-all duration-200 ease-out"
                    />

                    {/* Vertex Dots */}
                    {metrics.map((m, i) => {
                      const { x, y } = getCoordinates(i, m.value / 100);
                      return (
                        <g key={i} className="transition-all duration-200 ease-out">
                          <circle
                            cx={x}
                            cy={y}
                            r="3.5"
                            fill="var(--lime)"
                            stroke="#080909"
                            strokeWidth="1.5"
                          />
                        </g>
                      );
                    })}
                  </svg>
                )}
                <div>
                  {metrics.map((metric, i) => (
                    <div key={i}>
                      <span>{label(metric.label)}</span>
                      <b>{metric.value}%</b>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        {settings.techStackEnabled && !!tools.length && (
          <details className="entry">
            <summary>
              <span className="rowText">
                <strong>Tools &amp; technologies</strong>
                <span>{tools.map((t) => label(t.name)).join(' · ')}</span>
              </span>
            </summary>
            <dl className="details">
              {tools.map((t, i) => (
                <div key={i}>
                  <dt>{label(t.name)}</dt>
                  <dd>{label(t.tag)}</dd>
                </div>
              ))}
            </dl>
            {!!extra.length && (
              <details className="bio">
                <summary>More tools</summary>
                <dl className="details">
                  {extra.map((t) => (
                    <div key={t.name}>
                      <dt>{t.name}</dt>
                      <dd>{t.category}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
          </details>
        )}
        {settings.exploringEnabled && !!topics.length && (
          <div className="topics">
            <h3>Currently exploring</h3>
            <p>{topics.join(' · ')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
