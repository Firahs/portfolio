'use client';

import { WorkPanel } from './Portfolio';
import { useState } from 'react';
import { Fingerprint, Network, CodeXml, ShieldCheck, ScanSearch } from 'lucide-react';
import type { Project } from '@/data/projects';
import { External, Filter, More, Photo } from './PublicUI';

function ProjectThumbnail({ project }: { project: Project }) {
  const Icon = /hash/i.test(project.title)
    ? Fingerprint
    : /network|ids|ips/i.test(project.title)
      ? Network
      : /forensic/i.test(project.category)
        ? ScanSearch
        : /security/i.test(project.category)
          ? ShieldCheck
          : CodeXml;
  return (
    <span className="projectIcon">
      <Icon size={23} strokeWidth={1.6} aria-hidden />
      {project.imageUrl && <Photo src={project.imageUrl} sizes="48px" alt="" />}
    </span>
  );
}

export default function Projects({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState('All');
  const [expanded, setExpanded] = useState(false);
  const filtered = category === 'All' ? projects : projects.filter((p) => p.category === category);
  const featured = [...filtered.filter((p) => p.featured), ...filtered.filter((p) => !p.featured)].slice(
    0,
    3,
  );
  const visible = expanded ? filtered : featured;

  return (
    <WorkPanel id="projects">
      <div className="frame">
        <div className="sectionHead">
          <h2>Selected projects</h2>
          <Filter
            label="Project category"
            items={projects.map((p) => p.category)}
            value={category}
            change={(value) => {
              setCategory(value);
              setExpanded(false);
            }}
          />
        </div>
        {!projects.length && <p>No projects published yet.</p>}
        <div className="projectGrid">
          {visible.map((p) => (
            <details className="project entry" key={p.id}>
              <summary>
                <ProjectThumbnail project={p} />
                <span className="rowText">
                  <strong>{p.title}</strong>
                  <span>{p.subtitle || p.description}</span>
                  <span className="stack">{p.techStack?.slice(0, 3).join(' · ')}</span>
                </span>
              </summary>
              <div className="details">
                {p.imageUrl && (
                  <div className="projectImage">
                    <Photo src={p.imageUrl} alt={p.title} sizes="400px" />
                  </div>
                )}
                {p.category && <p className="meta">{p.category}</p>}
                {p.subtitle && <p>{p.description}</p>}
                {p.longDescription && p.longDescription !== p.description && <p>{p.longDescription}</p>}
                {!!p.highlights?.length && (
                  <ul>
                    {p.highlights.map((item, i) => (
                      <li key={i}>{item}</li>
                    ))}
                  </ul>
                )}
                <p>{p.techStack?.join(' · ')}</p>
                <div className="links">
                  <External href={p.github}>Repository</External>
                  <External href={p.liveDemo}>Live demo</External>
                </div>
              </div>
            </details>
          ))}
        </div>
        {filtered.length > featured.length && (
          <More label="projects" expanded={expanded} toggle={() => setExpanded(!expanded)} />
        )}
      </div>
    </WorkPanel>
  );
}
