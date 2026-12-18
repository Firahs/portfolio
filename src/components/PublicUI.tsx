'use client';

import { useLayoutEffect, useId, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';

export function Dialog({
  title,
  children,
  close,
  onArrow,
  sheet = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  sheet?: boolean;
  onArrow?: (direction: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={sheet ? 'sheet' : ''}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') onArrow?.(1);
        if (event.key === 'ArrowLeft') onArrow?.(-1);
      }}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div>
        <header>
          <h3 id={id}>{title}</h3>
          <button aria-label="Close" onClick={close} className="iconButton">
            <X size={21} />
          </button>
        </header>
        <div className="dialogBody">{children}</div>
      </div>
    </dialog>
  );
}

export function Photo({
  src,
  alt,
  sizes,
  priority = false,
}: {
  src?: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const [failed, setFailed] = useState('');
  if (!src || src === failed) return alt ? <span className="missing">{alt} · Image unavailable</span> : null;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      unoptimized={!src.startsWith('/images/')}
      onError={() => setFailed(src)}
    />
  );
}

export function External({ href, children }: { href?: string | null; children: ReactNode }) {
  if (!href || href === '#') return null;
  return (
    <a className="external" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={16} aria-hidden />
    </a>
  );
}

export function More({ expanded, toggle, label }: { expanded: boolean; toggle: () => void; label: string }) {
  return (
    <button className="more" aria-expanded={expanded} onClick={toggle}>
      {expanded ? 'Show less' : 'View all ' + label} <ChevronDown size={16} />
    </button>
  );
}

export function Filter({
  items,
  value,
  change,
  label,
}: {
  items: string[];
  value: string;
  change: (value: string) => void;
  label: string;
}) {
  const options = [...new Set(items.filter((item) => item && item !== 'All'))];
  if (options.length < 2) return null;
  return (
    <select aria-label={label} value={value} onChange={(e) => change(e.target.value)}>
      <option value="All">All categories</option>
      {options.map((item) => (
        <option key={item}>{item}</option>
      ))}
    </select>
  );
}
