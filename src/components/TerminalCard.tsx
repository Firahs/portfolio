'use client';

import { useState } from 'react';
import { SquareTerminal } from 'lucide-react';

type Outputs = Record<'whoami' | 'work' | 'research' | 'skills', string[]>;
export default function TerminalCard({ outputs }: { outputs: Outputs }) {
  const [current, setCurrent] = useState<keyof Outputs>('whoami');
  const lines = outputs[current].filter(
    (line) => typeof line === 'string' && line && line !== '[object Object]',
  );
  return (
    <div className="terminal">
      <div role="group" aria-label="Profile commands">
        <SquareTerminal size={17} aria-hidden />
        {(Object.keys(outputs) as (keyof Outputs)[]).map((key) => (
          <button key={key} aria-pressed={current === key} onClick={() => setCurrent(key)}>
            {key}
          </button>
        ))}
      </div>
      <div aria-live="polite" tabIndex={0} aria-label="Command output">
        <div key={current}>
          {(lines.length ? lines : ['No entries yet.']).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
