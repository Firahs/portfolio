'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  Image as ImageIcon,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  MapPin,
  Maximize2,
  Camera,
  Layers,
  CalendarDays,
  Sparkles,
  Play,
  Pause,
} from 'lucide-react';
import { galleryItems as fallbackGalleryItems, galleryCategories as fallbackCategories, type GalleryItem } from '../data/gallery';

interface GalleryProps {
  galleryItems?: GalleryItem[];
  galleryCategories?: string[];
  galleryStats?: {
    totalPhotos: number;
    totalCategories: number;
    timeline: string;
  };
}

export default function Gallery({
  galleryItems: customItems,
  galleryCategories: customCategories,
  galleryStats: customStats,
}: GalleryProps = {}) {
  const allItems: GalleryItem[] = (customItems && customItems.length > 0)
    ? customItems
    : fallbackGalleryItems;

  const categories = (customCategories && customCategories.length > 0)
    ? customCategories
    : fallbackCategories;

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [loadedImages, setLoadedImages] = useState<Record<string, boolean>>({});
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [centeredIndex, setCenteredIndex] = useState<number>(0);

  // Carousel refs for smooth 60fps requestAnimationFrame gliding
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef<number>(0);
  const targetPosRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragStartPosRef = useRef<number>(0);
  const didDragRef = useRef<boolean>(false);
  const stepPxRef = useRef<number>(364);

  // Reset carousel and lightbox when category changes
  const handleCategorySelect = (category: string) => {
    setActiveCategory(category);
    setSelectedIndex(null);
    posRef.current = 0;
    targetPosRef.current = null;
    setCenteredIndex(0);
  };

  // Filter items based on selected category
  const filteredItems = useMemo(() => {
    if (activeCategory === 'All') return allItems;
    return allItems.filter((item) => item.category === activeCategory);
  }, [allItems, activeCategory]);

  // Compute matching counts for each category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allItems.length };
    categories.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = allItems.filter((item) => item.category === cat).length;
      }
    });
    return counts;
  }, [allItems, categories]);

  // Compute dynamic stats if not provided via props
  const stats = useMemo(() => {
    if (customStats) return customStats;

    const totalPhotos = allItems.length;
    const uniqueCats = new Set(allItems.map((i) => i.category)).size;
    const totalCategories = uniqueCats > 0 ? uniqueCats : Math.max(1, categories.length - 1);

    const years: number[] = [];
    allItems.forEach((i) => {
      if (i.date) {
        const matches = i.date.match(/\b(19\d\d|20\d\d)\b/g);
        if (matches) {
          matches.forEach((y) => years.push(parseInt(y, 10)));
        }
      }
    });

    let timeline = '2024 — 2026';
    if (years.length > 0) {
      const min = Math.min(...years);
      const max = Math.max(...years);
      timeline = min === max ? `${min}` : `${min} — ${max}`;
    }

    return {
      totalPhotos,
      totalCategories,
      timeline,
    };
  }, [allItems, categories, customStats]);

  const totalFiltered = filteredItems.length;
  const isCarouselActive = totalFiltered >= 3;

  // Measure responsive card step width on resize
  useEffect(() => {
    const updateStep = () => {
      const w = window.innerWidth;
      if (w >= 1280) stepPxRef.current = 434; // 410px card + 24px gap
      else if (w >= 1024) stepPxRef.current = 404; // 380px card + 24px gap
      else if (w >= 640) stepPxRef.current = 370; // 350px card + 20px gap
      else stepPxRef.current = 306; // 290px card + 16px gap
    };
    updateStep();
    window.addEventListener('resize', updateStep);
    return () => window.removeEventListener('resize', updateStep);
  }, []);

  // Continuous 60fps carousel animation loop
  useEffect(() => {
    if (!isCarouselActive) return;

    let rafId: number;
    let lastTime = performance.now();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const wrapPos = (p: number) => ((p % totalFiltered) + totalFiltered) % totalFiltered;

    const applyTransforms = (pos: number) => {
      const step = stepPxRef.current;
      let closestIdx = 0;
      let minAbsD = Infinity;

      for (let i = 0; i < totalFiltered; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;

        let d = (i - pos) % totalFiltered;
        if (d > totalFiltered / 2) d -= totalFiltered;
        if (d < -totalFiltered / 2) d += totalFiltered;

        const absD = Math.abs(d);
        if (absD < minAbsD) {
          minAbsD = absD;
          closestIdx = i;
        }

        let scale = 0.76;
        let opacity = 0.55;
        if (absD <= 1) {
          scale = 1.06 - absD * (1.06 - 0.86);
          opacity = 1 - absD * (1 - 0.74);
        } else {
          const t = Math.min(absD - 1, 1);
          scale = 0.86 - t * (0.86 - 0.76);
          opacity = 0.74 - t * (0.74 - 0.55);
        }

        const translateX = d * step;
        const zIndex = Math.round(30 - absD * 10);

        el.style.transform = `translate3d(calc(-50% + ${translateX.toFixed(1)}px), -50%, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
      }

      setCenteredIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (targetPosRef.current !== null) {
        let diff = (targetPosRef.current - posRef.current) % totalFiltered;
        if (diff > totalFiltered / 2) diff -= totalFiltered;
        if (diff < -totalFiltered / 2) diff += totalFiltered;

        if (Math.abs(diff) < 0.004) {
          posRef.current = wrapPos(targetPosRef.current);
          targetPosRef.current = null;
        } else {
          posRef.current = wrapPos(posRef.current + diff * Math.min(1, dt * 8.5));
        }
      } else if (
        isPlaying &&
        !isHovered &&
        selectedIndex === null &&
        dragStartXRef.current === null &&
        !prefersReducedMotion
      ) {
        // Calm ~24-26px/sec glide speed
        posRef.current = wrapPos(posRef.current + dt * 0.06);
      }

      applyTransforms(posRef.current);
      rafId = requestAnimationFrame(tick);
    };

    applyTransforms(posRef.current);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isCarouselActive, totalFiltered, isPlaying, isHovered, selectedIndex]);

  const stepCarousel = (delta: number) => {
    if (!isCarouselActive) return;
    const base = targetPosRef.current !== null ? targetPosRef.current : Math.round(posRef.current);
    targetPosRef.current = ((base + delta) % totalFiltered + totalFiltered) % totalFiltered;
  };

  const focusCarouselIndex = (index: number) => {
    if (!isCarouselActive) return;
    targetPosRef.current = index;
  };

  // Lightbox Navigation Handlers
  const handleNext = useCallback(() => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! + 1) % filteredItems.length);
  }, [selectedIndex, filteredItems.length]);

  const handlePrev = useCallback(() => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! === 0 ? filteredItems.length - 1 : prev! - 1));
  }, [selectedIndex, filteredItems.length]);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    },
    [selectedIndex, handleNext, handlePrev]
  );

  useEffect(() => {
    if (selectedIndex !== null) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedIndex, handleKeyDown]);

  const currentItem: GalleryItem | null =
    selectedIndex !== null && filteredItems[selectedIndex]
      ? filteredItems[selectedIndex]
      : null;

  return (
    <section
      id="gallery"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-8 lg:pt-6 lg:pb-4 bg-[#080909] relative flex flex-col justify-start scroll-mt-16 border-t border-[#1a1c1c] overflow-x-hidden"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-4 lg:mb-3 pb-4 lg:pb-3 border-b border-[#303030]/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)] rounded-[1px]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                VISUAL JOURNAL &amp; ARCHIVE
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-white tracking-tight flex items-center gap-3 leading-tight">
              <span>GALLERY</span>
              <ImageIcon size={24} className="text-[#D7FF00] hidden sm:inline" />
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium">
              Academic Milestones, Community Events, Hackathons &amp; Campus Life.
            </p>
          </div>

          {/* Three Dynamic Statistics Badges */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 flex-shrink-0">
            {/* Stat 1: Total Photos */}
            <div className="bg-[#111313] border border-[#303030] rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-[#777777] uppercase tracking-wider">
                <Camera size={12} className="text-[#D7FF00]" />
                <span>Total Photos</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white font-mono mt-0.5">
                {stats.totalPhotos}
              </div>
            </div>

            {/* Stat 2: Total Categories */}
            <div className="bg-[#111313] border border-[#303030] rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-[#777777] uppercase tracking-wider">
                <Layers size={12} className="text-[#D7FF00]" />
                <span>Categories</span>
              </div>
              <div className="text-sm sm:text-base font-extrabold text-white font-mono mt-0.5">
                {stats.totalCategories}
              </div>
            </div>

            {/* Stat 3: Timeline Range */}
            <div className="bg-[#111313] border border-[#303030] rounded-xl px-3 py-1.5 sm:px-3.5 sm:py-2 flex flex-col justify-center">
              <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-mono text-[#777777] uppercase tracking-wider">
                <CalendarDays size={12} className="text-[#D7FF00]" />
                <span>Timeline</span>
              </div>
              <div className="text-xs sm:text-sm font-extrabold text-white font-mono mt-0.5 whitespace-nowrap">
                {stats.timeline}
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Pills */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 sm:gap-2 mb-4 lg:mb-3 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          {categories.map((category) => {
            const isSelected = activeCategory === category;
            const count = categoryCounts[category] ?? 0;

            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategorySelect(category)}
                className={`text-[11px] sm:text-xs font-mono px-2.5 sm:px-3 py-1.5 sm:py-1 min-h-[38px] sm:min-h-0 whitespace-nowrap shrink-0 rounded-lg transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_16px_rgba(215,255,0,0.35)]'
                    : 'bg-[#111313] text-[#A5A5A5] border border-[#303030] hover:text-white hover:border-[#D7FF00]/50 hover:bg-[#161818]'
                }`}
                aria-pressed={isSelected}
              >
                <span>{category}</span>
                <span
                  className={`text-[10px] px-1.5 rounded-full font-bold ${
                    isSelected
                      ? 'bg-black/20 text-black'
                      : 'bg-[#080909] text-[#777777] border border-[#252525]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Gallery Slideshow Stage */}
        {filteredItems.length === 0 ? (
          <div className="text-center py-16 px-4 bg-[#111313] border border-dashed border-[#303030] rounded-2xl">
            <Camera size={36} className="text-[#555555] mx-auto mb-3" />
            <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
              No Photos Found in &ldquo;{activeCategory}&rdquo;
            </h3>
            <p className="text-xs text-[#888888] font-mono mt-1">
              Select another category filter or add new pictures from the Admin Panel.
            </p>
            <button
              type="button"
              onClick={() => setActiveCategory('All')}
              className="mt-4 px-4 py-1.5 bg-[#D7FF00] text-black font-bold font-mono text-xs rounded hover:bg-[#cbf500] transition-colors cursor-pointer"
            >
              Reset to All Photos
            </button>
          </div>
        ) : !isCarouselActive ? (
          /* Graceful Centered Layout when fewer than 3 photos */
          <div className="flex flex-wrap items-center justify-center gap-5 py-4">
            {filteredItems.map((item, index) => {
              const isLoaded = loadedImages[item.id];
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedIndex(index)}
                  className="w-[290px] sm:w-[350px] lg:w-[390px] bg-[#111313] border border-[#D7FF00]/40 rounded-xl overflow-hidden group cursor-pointer shadow-[0_12px_36px_rgba(0,0,0,0.75)] transition-all duration-300 flex flex-col"
                  tabIndex={0}
                  role="button"
                  aria-label={`Open photo: ${item.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIndex(index);
                    }
                  }}
                >
                  <div className="relative aspect-video w-full shrink-0 bg-[#080909] overflow-hidden">
                    {!isLoaded && (
                      <div className="absolute inset-0 bg-[#0d0e0e] animate-pulse flex items-center justify-center">
                        <ImageIcon size={24} className="text-[#303030]" />
                      </div>
                    )}
                    <img
                      src={item.src}
                      alt={item.title}
                      loading="lazy"
                      onLoad={() => setLoadedImages((prev) => ({ ...prev, [item.id]: true }))}
                      className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
                        isLoaded ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-[#111313]/30 to-transparent pointer-events-none" />
                    <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                      <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[#D7FF00] border border-[#303030]">
                        {item.category}
                      </span>
                      {item.featured && (
                        <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#D7FF00]/20 text-[#D7FF00] border border-[#D7FF00]/40 flex items-center gap-1">
                          <Sparkles size={10} />
                          <span>Featured</span>
                        </span>
                      )}
                    </div>
                    <div className="absolute top-2.5 right-2.5 z-10 bg-black/80 backdrop-blur-md border border-[#303030] group-hover:border-[#D7FF00] p-1.5 rounded-lg text-[#A5A5A5] group-hover:text-[#D7FF00] transition-colors">
                      <Maximize2 size={13} />
                    </div>
                  </div>
                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-white group-hover:text-[#D7FF00] transition-colors leading-snug line-clamp-1">
                        {item.title}
                      </h3>
                      {(item.caption || item.description) && (
                        <p className="text-xs text-[#A5A5A5] mt-1 leading-relaxed line-clamp-2">
                          {item.caption || item.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[#303030]/60 text-[11px] font-mono text-[#777777]">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={12} className="text-[#A5A5A5]" />
                        <span>{item.date}</span>
                      </div>
                      {item.location && (
                        <div className="flex items-center gap-1 text-[#A5A5A5] max-w-[150px]">
                          <MapPin size={12} className="text-[#D7FF00] flex-shrink-0" />
                          <span className="truncate">{item.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Continuous Center-Focused Slideshow Carousel */
          <div>
            <div
              ref={stageRef}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') setIsHovered(true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse') setIsHovered(false);
                dragStartXRef.current = null;
              }}
              onPointerDown={(e) => {
                dragStartXRef.current = e.clientX;
                dragStartPosRef.current = posRef.current;
                didDragRef.current = false;
                targetPosRef.current = null;
              }}
              onPointerMove={(e) => {
                if (dragStartXRef.current === null) return;
                const dx = e.clientX - dragStartXRef.current;
                if (Math.abs(dx) > 6) didDragRef.current = true;
                const n = filteredItems.length;
                const nextPos = dragStartPosRef.current - dx / stepPxRef.current;
                posRef.current = ((nextPos % n) + n) % n;
              }}
              onPointerUp={() => {
                dragStartXRef.current = null;
              }}
              className="relative w-full h-[355px] sm:h-[375px] lg:h-[380px] xl:h-[400px] overflow-hidden select-none touch-pan-y"
              style={{
                maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
                WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
              }}
            >
              {filteredItems.map((item, index) => {
                const isLoaded = loadedImages[item.id];
                const isCentered = index === centeredIndex;

                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    onClick={() => {
                      if (didDragRef.current) {
                        didDragRef.current = false;
                        return;
                      }
                      if (isCentered) {
                        setSelectedIndex(index);
                      } else {
                        focusCarouselIndex(index);
                      }
                    }}
                    className={`absolute left-1/2 top-1/2 w-[290px] sm:w-[350px] lg:w-[380px] xl:w-[410px] bg-[#111313] rounded-xl overflow-hidden group cursor-pointer transition-[border-color,box-shadow] duration-300 flex flex-col will-change-transform ${
                      isCentered
                        ? 'border border-[#D7FF00]/45 shadow-[0_18px_48px_rgba(0,0,0,0.85),0_0_24px_rgba(215,255,0,0.12)]'
                        : 'border border-[#303030] hover:border-[#D7FF00]/40'
                    }`}
                    tabIndex={0}
                    role="button"
                    aria-label={isCentered ? `Open photo: ${item.title}` : `Focus photo: ${item.title}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isCentered) setSelectedIndex(index);
                        else focusCarouselIndex(index);
                      }
                    }}
                  >
                    {/* Image Container — Landscape 16:9 */}
                    <div className="relative aspect-video w-full shrink-0 bg-[#080909] overflow-hidden">
                      {!isLoaded && (
                        <div className="absolute inset-0 bg-[#0d0e0e] animate-pulse flex items-center justify-center">
                          <ImageIcon size={24} className="text-[#303030]" />
                        </div>
                      )}

                      <img
                        src={item.src}
                        alt={item.title}
                        loading="lazy"
                        draggable={false}
                        onLoad={() => setLoadedImages((prev) => ({ ...prev, [item.id]: true }))}
                        className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
                          isLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-[#111313]/30 to-transparent pointer-events-none" />

                      {/* Top Left: Category Badge & Featured Tag */}
                      <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[#D7FF00] border border-[#303030] shadow-sm">
                          {item.category}
                        </span>
                        {item.featured && (
                          <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-[#D7FF00]/20 text-[#D7FF00] border border-[#D7FF00]/40 flex items-center gap-1">
                            <Sparkles size={10} />
                            <span>Featured</span>
                          </span>
                        )}
                      </div>

                      {/* Top Right: Expand Action Icon (Always opens lightbox) */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIndex(index);
                        }}
                        className="absolute top-2.5 right-2.5 z-10 bg-black/80 backdrop-blur-md border border-[#303030] hover:border-[#D7FF00] p-1.5 rounded-lg text-[#A5A5A5] hover:text-[#D7FF00] transition-colors shadow-sm cursor-pointer"
                        aria-label={`Expand ${item.title}`}
                        title="Open full-size preview"
                      >
                        <Maximize2 size={13} />
                      </button>
                    </div>

                    {/* Card Content & Metadata */}
                    <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className={`text-sm font-extrabold transition-colors leading-snug line-clamp-1 ${
                          isCentered ? 'text-white group-hover:text-[#D7FF00]' : 'text-[#D0D4D4]'
                        }`}>
                          {item.title}
                        </h3>
                        {(item.caption || item.description) && (
                          <p className="text-[11px] sm:text-xs text-[#A5A5A5] mt-1 leading-relaxed line-clamp-2">
                            {item.caption || item.description}
                          </p>
                        )}
                      </div>

                      {/* Bottom Metadata: Date & Location */}
                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[#303030]/60 text-[11px] font-mono text-[#777777]">
                        <div className="flex items-center gap-1.5">
                          <Calendar size={11} className="text-[#A5A5A5]" />
                          <span>{item.date}</span>
                        </div>
                        {item.location && (
                          <div className="flex items-center gap-1 text-[#A5A5A5] max-w-[140px]">
                            <MapPin size={11} className="text-[#D7FF00] flex-shrink-0" />
                            <span className="truncate">{item.location}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact Carousel Controls */}
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepCarousel(-1)}
                  className="w-8 h-8 rounded-lg bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/60 text-[#A5A5A5] hover:text-[#D7FF00] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous slide"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/60 text-xs font-mono text-[#A5A5A5] hover:text-[#D7FF00] transition-colors cursor-pointer"
                  aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
                >
                  {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => stepCarousel(1)}
                  className="w-8 h-8 rounded-lg bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/60 text-[#A5A5A5] hover:text-[#D7FF00] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next slide"
                >
                  <ChevronRight size={16} />
                </button>
              </div>

              {/* Indicator Dots */}
              <div className="flex items-center gap-1.5">
                {filteredItems.map((item, idx) => {
                  const isActive = idx === centeredIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => focusCarouselIndex(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-5 bg-[#D7FF00]'
                          : 'w-1.5 bg-[#303030] hover:bg-[#555555]'
                      }`}
                      aria-label={`Go to slide ${idx + 1}: ${item.title}`}
                    />
                  );
                })}
              </div>

              <span className="hidden md:inline text-[10px] font-mono text-[#777777]">
                {isHovered ? 'Paused on hover' : 'Click side card to focus • Click center to expand'}
              </span>
            </div>
          </div>
        )}

      </div>

      {/* Full-Screen Interactive Lightbox Modal */}
      {currentItem && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-between p-4 sm:p-6 animate-fadeIn select-none"
          onClick={() => setSelectedIndex(null)}
        >
          {/* Lightbox Header */}
          <div
            className="w-full max-w-6xl flex items-center justify-between pb-3.5 border-b border-[#303030] text-xs font-mono z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-2.5 py-0.5 rounded bg-[#111313] border border-[#303030] text-[#D7FF00] font-bold text-xs flex-shrink-0">
                {currentItem.category}
              </span>
              <span className="text-white font-bold text-sm sm:text-base truncate">
                {currentItem.title}
              </span>
            </div>

            <div className="flex items-center gap-4 flex-shrink-0">
              <span className="text-[#888888] font-mono text-xs">
                {selectedIndex! + 1} / {filteredItems.length}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="text-[#A5A5A5] hover:text-[#D7FF00] p-1.5 rounded-lg hover:bg-[#1a1c1c] transition-colors cursor-pointer"
                aria-label="Close lightbox"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Main Stage with Navigation Arrows and Image */}
          <div
            className="relative w-full max-w-6xl flex-1 flex items-center justify-center my-4 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Previous Arrow Button */}
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 sm:left-4 z-20 w-11 h-11 rounded-full bg-[#111313]/90 border border-[#303030] hover:border-[#D7FF00] text-white hover:text-[#D7FF00] flex items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105"
              aria-label="Previous photo"
            >
              <ChevronLeft size={24} />
            </button>

            {/* Centered High-Res Image in 16:9 Presentation */}
            <div className="relative w-full h-full max-h-[72vh] flex items-center justify-center p-2">
              <img
                src={currentItem.src}
                alt={currentItem.title}
                className="max-w-full max-h-[72vh] w-auto h-auto object-contain rounded-lg border border-[#252525] shadow-[0_0_50px_rgba(0,0,0,0.9)]"
              />
            </div>

            {/* Next Arrow Button */}
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 sm:right-4 z-20 w-11 h-11 rounded-full bg-[#111313]/90 border border-[#303030] hover:border-[#D7FF00] text-white hover:text-[#D7FF00] flex items-center justify-center transition-all cursor-pointer shadow-lg hover:scale-105"
              aria-label="Next photo"
            >
              <ChevronRight size={24} />
            </button>
          </div>

          {/* Lightbox Caption & Metadata Footer */}
          <div
            className="w-full max-w-6xl pt-3.5 border-t border-[#303030] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-[#A5A5A5] z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-white text-center sm:text-left text-xs sm:text-sm line-clamp-2 max-w-2xl font-sans">
              {currentItem.caption || currentItem.description || currentItem.title}
            </p>
            <div className="flex items-center gap-4 text-[#888888] flex-shrink-0">
              <span className="flex items-center gap-1.5">
                <Calendar size={13} className="text-[#A5A5A5]" />
                <span>{currentItem.date}</span>
              </span>
              {currentItem.location && (
                <span className="flex items-center gap-1.5 text-[#C5C5C5]">
                  <MapPin size={13} className="text-[#D7FF00]" />
                  <span>{currentItem.location}</span>
                </span>
              )}
              <span className="hidden md:inline text-[#D7FF00] font-bold">
                [Esc to close • ← → to browse]
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
