'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import type { GalleryItem } from '@/data/gallery';
import { Dialog, Filter, Photo } from './PublicUI';

interface GalleryProps {
  galleryItems: GalleryItem[];
  galleryCategories: string[];
  galleryStats: { totalPhotos: number; totalCategories: number; timeline: string };
}

export default function Gallery({ galleryItems, galleryCategories, galleryStats }: GalleryProps) {
  const [category, setCategory] = useState('All');
  const [index, setIndex] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const categories = galleryItems.map((item) => item.category);
  const items = category === 'All' ? galleryItems : galleryItems.filter((item) => item.category === category);
  const count = items.length;
  const selected = index === null ? null : items[index];

  useEffect(() => {
    if (!playing || count < 2) return;
    const timer = setInterval(() => setIndex((i) => (i === null ? null : (i + 1) % count)), 4500);
    return () => clearInterval(timer);
  }, [playing, count]);

  function move(direction: number) {
    if (index !== null) setIndex((index + direction + count) % count);
    else {
      const el = strip.current;
      if (!el?.firstElementChild) return;
      const end = el.scrollWidth - el.clientWidth;
      const step = el.firstElementChild.clientWidth + 16;
      if (direction > 0 && el.scrollLeft >= end - 1) el.scrollTo({ left: 0 });
      else if (direction < 0 && el.scrollLeft <= 1) el.scrollTo({ left: end });
      else el.scrollBy({ left: direction * step });
    }
  }

  const arrows = count > 1 && (
    <>
      <button className="iconButton" aria-label="Previous photo" onClick={() => move(-1)}>
        <ChevronLeft />
      </button>
      <button className="iconButton" aria-label="Next photo" onClick={() => move(1)}>
        <ChevronRight />
      </button>
    </>
  );

  return (
    <section id="gallery">
      <div className="frame">
        <div className="sectionHead">
          <h2>Gallery</h2>
          <div className="filters">
            <Filter
              label="Photo category"
              value={category}
              items={[...galleryCategories.filter((c) => categories.includes(c)), ...categories]}
              change={(value) => {
                setCategory(value);
                strip.current?.scrollTo({ left: 0, behavior: 'instant' });
              }}
            />
            {arrows}
          </div>
        </div>
        {galleryItems.length ? (
          <p className="meta">
            {galleryStats.totalPhotos} photos · {galleryStats.totalCategories} categories ·{' '}
            {galleryStats.timeline}
          </p>
        ) : (
          <p>No photographs published yet.</p>
        )}
        <div className="strip" ref={strip}>
          {items.map((item, i) => (
            <button key={item.id} onClick={() => setIndex(i)}>
              <span>
                <Photo src={item.src} alt="" sizes="(max-width: 767px) 80vw, 400px" />
              </span>
              {item.title}
              <span className="photoCategory">
                {item.category}
                {item.featured && ' · Featured'}
              </span>
            </button>
          ))}
        </div>
      </div>
      {selected && (
        <Dialog
          title={selected.title}
          onArrow={move}
          close={() => {
            setPlaying(false);
            setIndex(null);
          }}
        >
          <div>
            <div key={selected.id} className="media">
              <Photo src={selected.src} alt={selected.title} sizes="760px" />
            </div>
            <div className="links">
              {arrows}
              {count > 1 && (
                <button
                  aria-label={playing ? 'Pause slideshow' : 'Start slideshow'}
                  className="iconButton"
                  onClick={() => setPlaying(!playing)}
                >
                  {playing ? <Pause size={18} /> : <Play size={18} />}
                </button>
              )}
              <span className="meta">
                {(index ?? 0) + 1} / {count}
              </span>
            </div>
            <p>{selected.caption || selected.description}</p>
            <p className="meta">
              {[selected.category, selected.date, selected.location].filter(Boolean).join(' · ')}
            </p>
          </div>
        </Dialog>
      )}
    </section>
  );
}
