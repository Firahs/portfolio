'use client';

import { useState, useEffect } from 'react';

const DEFAULT_OUTPUT_LINES = [
  'Security Researcher',
  'CTF Player',
  'Open Source Enthusiast',
  'Always Learning',
];

export default function TerminalCard({ lines }: { lines?: string[] } = {}) {
  const outputLines = lines && lines.length > 0 ? lines : DEFAULT_OUTPUT_LINES;
  const [typedCommand, setTypedCommand] = useState('');
  const [revealedLines, setRevealedLines] = useState(0);
  const [isBottomPromptVisible, setIsBottomPromptVisible] = useState(false);

  useEffect(() => {
    // Accessibility check: immediately display all if user prefers reduced motion
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedCommand('whoami');
      setRevealedLines(outputLines.length);
      setIsBottomPromptVisible(true);
      return;
    }

    const command = 'whoami';
    let currentIdx = 0;
    const typingInterval = 65; // ~65ms per character

    // Step 1: Type 'whoami'
    const typingTimer = setInterval(() => {
      currentIdx++;
      setTypedCommand(command.slice(0, currentIdx));

      if (currentIdx >= command.length) {
        clearInterval(typingTimer);

        // Step 2: Brief pause before output lines reveal
        setTimeout(() => {
          let lineIdx = 0;
          const lineInterval = setInterval(() => {
            lineIdx++;
            setRevealedLines(lineIdx);

            if (lineIdx >= outputLines.length) {
              clearInterval(lineInterval);

              // Step 3: Brief pause before bottom prompt appears
              setTimeout(() => {
                setIsBottomPromptVisible(true);
              }, 200);
            }
          }, 180);
        }, 220);
      }
    }, typingInterval);

    return () => clearInterval(typingTimer);
  }, [outputLines.length]);

  return (
    <div className="w-[280px] sm:w-[310px] bg-[#111313]/95 border border-[#303030] rounded-md shadow-2xl backdrop-blur-md overflow-hidden transition-all duration-300 hover:border-[#D7FF00]/40">
      {/* Terminal Titlebar */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#303030]/80 bg-[#0c0d0d]">
        {/* Three lime window indicators */}
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#D7FF00] inline-block shadow-[0_0_6px_rgba(215,255,0,0.6)]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#D7FF00]/60 inline-block" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#D7FF00]/30 inline-block" />
        </div>
        {/* Window controls */}
        <div className="flex items-center gap-2 text-[#777777] text-xs font-mono select-none">
          <span className="hover:text-white cursor-default">—</span>
          <span className="hover:text-white cursor-default text-[10px]">□</span>
          <span className="hover:text-white cursor-default text-[11px]">✕</span>
        </div>
      </div>

      {/* Terminal Body */}
      <div className="p-4 font-mono text-xs sm:text-[13px] leading-relaxed select-text min-h-[178px] flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1 text-[#FFFFFF]">
            <span className="text-[#D7FF00] font-semibold">mr_m33k@portfolio</span>
            <span className="text-[#777777]">:</span>
            <span className="text-[#A5A5A5]">~$</span>
            <span className="text-white font-medium ml-1" suppressHydrationWarning>
              {typedCommand}
            </span>
            {!isBottomPromptVisible && (
              <span
                className="inline-block w-1.5 h-3.5 bg-[#D7FF00] animate-terminal-cursor ml-0.5 shadow-[0_0_6px_rgba(215,255,0,0.8)]"
                aria-hidden="true"
              />
            )}
          </div>

          <div className="mt-2.5 space-y-1 text-[#E0E0E0] pl-1 font-mono text-xs">
            {outputLines.map((line, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-1.5 transition-all duration-200 ${
                  idx < revealedLines
                    ? 'opacity-100 translate-x-0'
                    : 'opacity-0 -translate-x-1 pointer-events-none'
                }`}
              >
                <span className="text-[#D7FF00] font-bold">&gt;</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`mt-3 pt-2 border-t border-[#303030]/50 flex items-center gap-1.5 text-xs text-[#D7FF00] transition-opacity duration-300 ${
            isBottomPromptVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        >
          <span className="text-white font-semibold">$</span>
          <span>~/shorif</span>
          <span
            className="inline-block w-2 h-3.5 bg-[#D7FF00] animate-terminal-cursor ml-0.5 shadow-[0_0_8px_rgba(215,255,0,0.8)]"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
