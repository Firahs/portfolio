'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { Briefcase, ShieldCheck, Users, FileText } from 'lucide-react';

const statsData = [
  {
    icon: Briefcase,
    value: '10+',
    label: 'Projects',
    sublabel: 'Tools & Systems',
  },
  {
    icon: ShieldCheck,
    value: '100+',
    label: 'Vulnerabilities Identified',
    sublabel: '(Labs/CTF)',
  },
  {
    icon: Users,
    value: '3+',
    label: 'Clubs & Communities',
    sublabel: 'Leadership & Mentoring',
  },
  {
    icon: FileText,
    value: 'Ongoing',
    label: 'Research & Exploration',
    sublabel: 'AI & Protocol Security',
  },
];

interface ParsedStat {
  isNumeric: boolean;
  target: number;
  suffix: string;
  staticText: string;
}

function parseStatValue(raw: string | number): ParsedStat {
  const str = String(raw).trim();
  const match = str.match(/^(\d+)(.*)$/);
  if (match) {
    return {
      isNumeric: true,
      target: parseInt(match[1], 10),
      suffix: match[2],
      staticText: str,
    };
  }
  return {
    isNumeric: false,
    target: 0,
    suffix: '',
    staticText: str,
  };
}

function StatCounterValue({
  rawValue,
  startAnimation,
}: {
  rawValue: string | number;
  startAnimation: boolean;
}) {
  const parsed = useMemo(() => parseStatValue(rawValue), [rawValue]);
  const [currentVal, setCurrentVal] = useState(0);

  useEffect(() => {
    if (!parsed.isNumeric || !startAnimation) return;

    // Check accessibility reduced motion preference
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCurrentVal(parsed.target);
      return;
    }

    const duration = 1500; // ~1.5 seconds smooth timing
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth ease-out cubic: 1 - (1 - t)^3
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const nextVal = Math.floor(easeOut * parsed.target);

      setCurrentVal(nextVal);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCurrentVal(parsed.target);
      }
    };

    const rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [startAnimation, parsed]);

  if (!parsed.isNumeric) {
    return <span>{parsed.staticText}</span>;
  }

  return (
    <span>
      {startAnimation ? currentVal : 0}
      {parsed.suffix}
    </span>
  );
}

export default function Stats({ className = '', items }: { className?: string; items?: any[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    if (hasAnimated) return;

    if (typeof window === 'undefined') {
      setHasAnimated(true);
      return;
    }

    // Check if already in viewport on mount (e.g. Hero section above the fold)
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom >= 0) {
        setHasAnimated(true);
        return;
      }
    }

    if (!('IntersectionObserver' in window)) {
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setHasAnimated(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    } else {
      setHasAnimated(true);
    }

    return () => observer.disconnect();
  }, [hasAnimated]);

  const displayItems = items && items.length > 0 ? items.map((it) => {
    let Icon = Briefcase;
    if (it.icon === 'ShieldCheck') Icon = ShieldCheck;
    else if (it.icon === 'Users') Icon = Users;
    else if (it.icon === 'FileText') Icon = FileText;
    else if (typeof it.icon === 'function') Icon = it.icon;
    return {
      icon: Icon,
      value: it.value,
      label: it.label,
      sublabel: it.sublabel,
    };
  }) : statsData;

  return (
    <div
      ref={containerRef}
      className={`relative z-20 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 ${className}`}
    >
      <div className="bg-[#111313]/90 backdrop-blur-md border border-[#D7FF00]/40 rounded-lg p-1.5 sm:px-3 sm:py-2 shadow-[0_8px_24px_rgba(0,0,0,0.6)] hover:border-[#D7FF00]/60 transition-colors">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#303030]">
          {displayItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="flex items-center gap-1.5 xs:gap-2 sm:gap-3.5 px-1.5 py-1.5 xs:px-2 sm:px-4 sm:py-1.5 transition-colors hover:bg-[#161818] rounded group"
              >
                {/* Icon inside subtle border */}
                <div className="w-7 h-7 sm:w-9 sm:h-9 rounded bg-[#080909] border border-[#303030] flex items-center justify-center flex-shrink-0 group-hover:border-[#D7FF00]/40 transition-colors">
                  <Icon size={14} className="text-white sm:hidden" strokeWidth={2} />
                  <Icon size={16} className="text-white hidden sm:block" strokeWidth={2} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-sm xs:text-base sm:text-lg lg:text-xl font-extrabold text-white tracking-tight flex items-center gap-1 font-mono leading-tight">
                    <StatCounterValue rawValue={item.value} startAnimation={hasAnimated} />
                  </div>
                  <div className="text-[9.5px] xs:text-[10px] sm:text-[11px] lg:text-xs font-semibold text-[#E0E0E0] leading-tight break-normal hyphens-none">
                    {item.label}
                  </div>
                  {item.sublabel && (
                    <div className="text-[8px] xs:text-[9px] sm:text-[10px] text-[#A5A5A5] font-mono leading-tight mt-0.5 break-normal hyphens-none">
                      {item.sublabel}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
