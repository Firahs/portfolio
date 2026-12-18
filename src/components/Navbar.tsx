'use client';

import { useEffect, useRef, useState } from 'react';
import { Menu, ChevronDown, ArrowUpRight } from 'lucide-react';
import { Dialog } from './PublicUI';

import { sections as links } from './sections';

export default function Navbar({ archive }: { archive?: string }) {
  const [active, setActive] = useState(archive || 'home');
  const [menu, setMenu] = useState(false);
  const more = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.portfolio > section[id]');
    function update() {
      let current = archive || 'home';
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      let top = -Infinity;
      for (const section of sections) {
        const rect = section.getBoundingClientRect();
        if (rect.height && rect.top <= 140 && rect.top > top) {
          current = section.id;
          top = rect.top;
        }
      }
      setActive(bottom ? 'contact' : current);
    }
    function outside(e: Event) {
      if (more.current && !more.current.contains(e.target as Node)) more.current.open = false;
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    const observer = new ResizeObserver(update);
    sections.forEach((s) => observer.observe(s));
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [archive]);

  function link(label: string) {
    const id = label.toLowerCase();
    const target = archive && id !== archive && id !== 'contact' ? '/#' : '#';
    return (
      <a
        key={id}
        href={target + id}
        aria-current={active === id ? 'location' : undefined}
        onClick={() => {
          if (more.current) more.current.open = false;
          setMenu(false);
        }}
      >
        {label}
      </a>
    );
  }

  return (
    <header className="mast">
      <div className="frame mastInner">
        <a className="brand" href={archive ? '/#home' : '#home'} aria-label="Shorif home">
          <span>/</span>shorif<span>_</span>
        </a>
        <nav aria-label="Main" className="wideNav">
          {links.slice(0, 5).map(link)}
          <div className="extraLinks">{links.slice(5, -1).map(link)}</div>
          <details
            ref={more}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && more.current) {
                more.current.open = false;
                more.current.querySelector('summary')?.focus();
              }
            }}
          >
            <summary className={links.slice(5, -1).some((l) => l.toLowerCase() === active) ? 'selected' : ''}>
              More <ChevronDown size={15} />
            </summary>
            <div>{links.slice(5, -1).map(link)}</div>
          </details>
        </nav>
        <a className="action talk" href="#contact">
          Let’s Talk <ArrowUpRight size={17} />
        </a>
        <button
          className="menuToggle iconButton"
          onClick={() => setMenu(true)}
          aria-label="Open menu"
          aria-expanded={menu}
        >
          <Menu />
        </button>
      </div>
      {menu && (
        <Dialog title="Navigate" sheet close={() => setMenu(false)}>
          <nav aria-label="Mobile">{links.map(link)}</nav>
        </Dialog>
      )}
    </header>
  );
}
