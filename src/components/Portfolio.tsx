'use client';

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import Navbar from './Navbar';
import './portfolio.css';

const views = ['projects', 'research', 'blog'];
const labels = ['Projects', 'Research', 'Writing'];

const mobileQuery = '(max-width: 767px)';
const Tabbed = createContext(false);

function observeWidth(notify: () => void) {
  const query = matchMedia(mobileQuery);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

export function WorkPanel({ id, children }: { id: string; children: ReactNode }) {
  const tabbed = useContext(Tabbed);
  const attributes = tabbed ? { role: 'tabpanel', 'aria-labelledby': id + '-tab', tabIndex: 0 } : {};
  return (
    <section id={id} className="workPanel" {...attributes}>
      {children}
    </section>
  );
}

export default function Portfolio({ children, archive }: { children: ReactNode; archive?: string }) {
  const mobile = useSyncExternalStore(
    observeWidth,
    () => matchMedia(mobileQuery).matches,
    () => false,
  );
  const [view, setView] = useState(views[0]);

  useEffect(() => {
    if (archive) return;
    let frame = 0;
    function followHash() {
      const hash = location.hash.slice(1);
      const id = hash.startsWith('blog-') ? 'blog' : hash;
      if (!views.includes(id)) return;
      setView(id);
      // The selected panel needs to be visible before native anchor scrolling can work.
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (matchMedia(mobileQuery).matches) document.getElementById('work-tabs')?.scrollIntoView();
      });
    }
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', followHash);
    };
  }, [archive]);

  function select(index: number) {
    setView(views[index]);
    history.replaceState(null, '', '#' + views[index]);
  }

  return (
    <main id="top" className={archive ? 'portfolio archive' : 'portfolio home'} data-view={view}>
      <Navbar archive={archive} />
      {!archive && (
        <div id="work-tabs" role="tablist" aria-label="Selected work" className="workTabs frame">
          {views.map((id, i) => (
            <button
              role="tab"
              key={id}
              aria-controls={id}
              aria-selected={id === view}
              id={id + '-tab'}
              tabIndex={id === view ? 0 : -1}
              onClick={() => select(i)}
              onKeyDown={(event) => {
                const index = { ArrowLeft: (i + 2) % 3, ArrowRight: (i + 1) % 3, Home: 0, End: 2 }[event.key];
                if (index === undefined) return;
                event.preventDefault();
                select(index);
                document.getElementById(views[index] + '-tab')?.focus();
              }}
            >
              {labels[i]}
            </button>
          ))}
        </div>
      )}
      <Tabbed.Provider value={mobile && !archive}>{children}</Tabbed.Provider>
    </main>
  );
}
