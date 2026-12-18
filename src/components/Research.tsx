'use client';

import { WorkPanel } from './Portfolio';
import { useState } from 'react';
import type { Publication, Research as Study, ResearchSettings, ResearchStats } from '@/data/research';
import { External, More, Photo } from './PublicUI';

type ResearchProps = {
  research: Study[];
  publications: Publication[];
  settings: ResearchSettings;
  stats: ResearchStats;
};

function selected<T extends { featured?: boolean }>(items: T[], limit: number) {
  const featured = items.filter((item) => item.featured !== false);
  return (featured.length ? featured : items).slice(0, Math.max(1, limit));
}

export default function Research({ research, publications, settings, stats }: ResearchProps) {
  const [all, setAll] = useState(false);
  const [allPapers, setAllPapers] = useState(false);
  const studies = selected(research, settings.featuredResearchLimit ?? 4);
  const papers = selected(publications, settings.featuredPublicationsLimit ?? 2);
  return (
    <WorkPanel id="research">
      <div className="frame">
        <div className="sectionHead">
          <h2>Research &amp; publications</h2>
          {settings.scholarEnabled && (
            <External href={settings.scholarUrl}>{settings.scholarButtonText || 'Google Scholar'}</External>
          )}
        </div>
        {research.length + publications.length === 0 ? (
          <p>No research published yet.</p>
        ) : (
          <p className="meta">
            {stats.totalResearch} studies · {stats.ongoingResearch} ongoing · {stats.publishedPapers}{' '}
            published · {stats.researchAreas} areas
          </p>
        )}
        {(all ? research : studies).map((item) => (
          <details className="entry" key={item.id}>
            <summary>
              <span className="rowText">
                <small>{[item.status, item.domain].filter(Boolean).join(' · ')}</small>
                <strong>{item.title}</strong>
                <span className="abstract">{item.abstract}</span>
              </span>
            </summary>
            <div className="details">
              {item.thumbnailUrl && (
                <div className="media">
                  <Photo src={item.thumbnailUrl} alt={item.title} sizes="600px" />
                </div>
              )}
              <p>{[item.date, item.affiliation, item.venue].filter(Boolean).join(' · ')}</p>
              {item.description !== item.abstract && <p>{item.description}</p>}
              <p>{item.keywords?.join(' · ')}</p>
              <div className="links">
                <External href={item.pdfUrl}>PDF</External>
                <External href={item.paperUrl}>Paper</External>
                <External href={item.githubUrl}>Repository</External>
              </div>
            </div>
          </details>
        ))}
        {studies.length < research.length && (
          <More expanded={all} toggle={() => setAll(!all)} label="research" />
        )}
        {!!publications.length && <h3 className="subhead">Publications</h3>}
        {(allPapers ? publications : papers).map((p) => (
          <details className="entry" key={p.id}>
            <summary>
              <span className="rowText">
                <small>{[p.status, p.type, p.year].filter(Boolean).join(' · ')}</small>
                <strong>{p.title}</strong>
                <span>{p.authors}</span>
              </span>
            </summary>
            <div className="details">
              <p>{[p.journalConference, p.publisher, p.publicationDate].filter(Boolean).join(' · ')}</p>
              <p>{p.abstract}</p>
              <div className="links">
                {p.doi && (
                  <External href={p.doi.startsWith('http') ? p.doi : 'https://doi.org/' + p.doi}>
                    DOI
                  </External>
                )}
                <External href={p.pdfUrl}>PDF</External>
                <External href={p.paperUrl}>Paper</External>
              </div>
            </div>
          </details>
        ))}
        {papers.length < publications.length && (
          <More expanded={allPapers} toggle={() => setAllPapers(!allPapers)} label="publications" />
        )}
      </div>
    </WorkPanel>
  );
}
