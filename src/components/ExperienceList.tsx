'use client';

import { useState } from 'react';
import type { Activity } from '@/data/activities';
import type { Achievement } from '@/data/achievements';
import { Dialog, External, More, Photo } from './PublicUI';

type Entry = Activity | Achievement;

export default function ExperienceList({ title, items }: { title: string; items: Entry[] }) {
  const [expanded, setExpanded] = useState(false);
  const [preview, setPreview] = useState<Entry | null>(null);
  const id = title.toLowerCase();
  return (
    <section id={id}>
      <div className="frame">
        <h2>{title}</h2>
        {!items.length && <p>No {id} published yet.</p>}
        {(expanded ? items : items.slice(0, 3)).map((item) => (
          <details className="entry" key={item.id}>
            <summary>
              {item.org_logo && (
                <span className="org">
                  <Photo src={item.org_logo} alt="" sizes="44px" />
                </span>
              )}
              <span className="rowText">
                <strong>{item.title}</strong>
                <span>{item.organization}</span>
              </span>
              <span className="date">{'date' in item ? item.date : item.duration}</span>
            </summary>
            <div className="details">
              <p>
                {[item.role, item.badge, 'category' in item && item.category].filter(Boolean).join(' · ')}
              </p>
              <p>{item.description}</p>
              <div className="links">
                {item.image_url && (
                  <button className="external" onClick={() => setPreview(item)}>
                    View image
                  </button>
                )}
                {'date' in item ? (
                  <External href={item.certificate_url}>Certificate</External>
                ) : (
                  <External href={item.website_url}>Website</External>
                )}
              </div>
            </div>
          </details>
        ))}
        {items.length > 3 && <More label={id} expanded={expanded} toggle={() => setExpanded(!expanded)} />}
      </div>
      {preview && (
        <Dialog title={preview.title} close={() => setPreview(null)}>
          <div className="media">
            <Photo src={preview.image_url} alt={preview.title} sizes="700px" />
          </div>
          <p>{preview.organization}</p>
        </Dialog>
      )}
    </section>
  );
}
