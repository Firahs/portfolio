'use client';

import { useState } from 'react';
import { Award } from 'lucide-react';
import type { Certification } from '../data/certifications';
import { Dialog, External, More, Photo } from './PublicUI';

// Helper to resolve official organization logos dynamically
function getOrgLogo(cert: Certification): string | undefined {
  if (cert.orgLogo) return cert.orgLogo;

  const org = (cert.organization || '').toLowerCase();
  if (org.includes('cyberbangla')) return '/images/cyberbangla_logo.png';
  if (org.includes('hackviser')) return '/images/hackviser_logo.svg';
  if (org.includes('cyberwarfare')) return '/images/cyberwarfare_logo.webp';
  if (org.includes('tryhackme')) return '/images/tryhackme_icon.png';
  return undefined;
}

export default function Certifications({ certifications }: { certifications: Certification[] }) {
  const [all, setAll] = useState(false);
  const [cert, setCert] = useState<Certification | null>(null);
  const [zoom, setZoom] = useState(false);
  const featured = certifications.filter((item) => item.featured);
  const preview = [...featured, ...certifications.filter((item) => !item.featured)].slice(0, 4);
  return (
    <section id="certifications">
      <div className="frame">
        <h2>Certifications</h2>
        {!certifications.length && <p>No certificates published yet.</p>}
        <div className="credentials">
          {(all ? certifications : preview).map((item) => (
            <button key={item.id} className="articleRow" onClick={() => setCert(item)}>
              <span className="org">
                {getOrgLogo(item) ? <Photo src={getOrgLogo(item)} alt="" sizes="44px" /> : <Award />}
              </span>
              <span className="rowText">
                <strong>{item.name}</strong>
                <span>{[item.organization, item.issueDate].filter(Boolean).join(' · ')}</span>
              </span>
            </button>
          ))}
        </div>
        {preview.length < certifications.length && (
          <More expanded={all} toggle={() => setAll(!all)} label="certifications" />
        )}
      </div>
      {cert && (
        <Dialog
          title={cert.name}
          close={() => {
            setCert(null);
            setZoom(false);
          }}
        >
          <p>{[cert.organization, cert.issueDate, cert.category].filter(Boolean).join(' · ')}</p>
          {cert.imageUrl && (
            <div className="zoomFrame">
              <button
                className="media"
                aria-pressed={zoom}
                aria-label="Zoom certificate"
                onClick={() => setZoom(!zoom)}
              >
                <Photo src={cert.imageUrl} alt={cert.name} sizes="1000px" />
              </button>
            </div>
          )}
          <p>{cert.description}</p>
          {cert.credentialId && <p>Credential ID {cert.credentialId}</p>}
          <External href={cert.credentialUrl}>Verify credential</External>
        </Dialog>
      )}
    </section>
  );
}
