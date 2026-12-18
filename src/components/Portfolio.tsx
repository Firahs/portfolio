'use client';

import type { ReactNode } from 'react';
import Navbar from './Navbar';
import './portfolio.css';

export function WorkPanel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="workPanel">
      {children}
    </section>
  );
}

export default function Portfolio({ children, archive }: { children: ReactNode; archive?: string }) {
  return (
    <main id="top" className={archive ? 'portfolio archive' : 'portfolio home'}>
      <Navbar archive={archive} />
      {children}
    </main>
  );
}
