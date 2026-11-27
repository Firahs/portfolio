'use client';

import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Calendar,
  Clock,
  ArrowUpRight,
  BookOpen,
  X,
  Share2,
  Tag,
  Search,
  ChevronDown,
  Sparkles,
  ExternalLink,
  Shield,
  Check,
  Flame,
} from 'lucide-react';
import { blogPosts as fallbackPosts, blogCategories, type BlogPost } from '../data/blog';

interface BlogProps {
  blogPosts?: BlogPost[];
}

export default function Blog({ blogPosts: customPosts }: BlogProps = {}) {
  const allPosts = (customPosts && customPosts.length > 0) ? customPosts : fallbackPosts;

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  // Reset expansion when category or search query changes
  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setIsExpanded(false);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setIsExpanded(false);
  };

  // Compute category count map across all published posts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allPosts.length };
    blogCategories.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = allPosts.filter((p) => p.category === cat).length;
      }
    });
    return counts;
  }, [allPosts]);

  // Filter posts based on activeCategory and searchQuery
  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
      const matchesCategory =
        activeCategory === 'All' || post.category === activeCategory;

      if (!matchesCategory) return false;

      if (!searchQuery.trim()) return true;

      const q = searchQuery.toLowerCase().trim();
      const titleMatch = (post.title || '').toLowerCase().includes(q);
      const summaryMatch = (post.summary || '').toLowerCase().includes(q);
      const categoryMatch = (post.category || '').toLowerCase().includes(q);
      const tagsMatch = post.tags && post.tags.some((t) => t.toLowerCase().includes(q));

      return titleMatch || summaryMatch || categoryMatch || tagsMatch;
    });
  }, [allPosts, activeCategory, searchQuery]);

  // Determine the Featured Article
  // Priority: explicit featured === true, else fallback to first post
  const featuredArticle = useMemo(() => {
    if (filteredPosts.length === 0) return null;
    const explicitFeatured = filteredPosts.find((p) => p.featured);
    return explicitFeatured || filteredPosts[0];
  }, [filteredPosts]);

  // Regular articles exclude the featured article currently highlighted
  const regularArticles = useMemo(() => {
    if (!featuredArticle) return [];
    return filteredPosts.filter((p) => p.id !== featuredArticle.id);
  }, [filteredPosts, featuredArticle]);

  // Display only 2 regular articles initially (1 featured + 2 regular row) to fit 100vh; expand to show all
  const displayedRegularArticles = isExpanded
    ? regularArticles
    : regularArticles.slice(0, 2);

  const remainingCount = Math.max(0, regularArticles.length - 2);
  const hasMore = regularArticles.length > 2;

  // Share handler with clipboard fallback
  const handleShare = (post: BlogPost, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const shareUrl = typeof window !== 'undefined'
      ? `${window.location.origin}/#blog-${post.slug}`
      : `https://shorifmia.me/#blog-${post.slug}`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({
        title: post.title,
        text: post.summary,
        url: shareUrl,
      }).catch(() => {
        if (navigator.clipboard) {
          navigator.clipboard.writeText(shareUrl);
          setCopiedSlug(post.slug);
          setTimeout(() => setCopiedSlug(null), 2500);
        }
      });
    } else if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopiedSlug(post.slug);
      setTimeout(() => setCopiedSlug(null), 2500);
    }
  };

  // Keyboard navigation for reader modal
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedPost(null);
    },
    []
  );

  useEffect(() => {
    if (selectedPost) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [selectedPost, handleKeyDown]);

  // Compact placeholder cover for articles without custom featuredImage
  const renderCompactCoverPlaceholder = (category: string) => (
    <div className="w-full h-full bg-[#0a0c0c] relative overflow-hidden flex items-center justify-center p-3">
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #D7FF00 1px, transparent 0)',
          backgroundSize: '16px 16px',
        }}
      />
      <div className="relative z-10 flex items-center gap-2 text-[#777777]">
        <div className="w-6 h-6 rounded bg-[#141616] border border-[#252525] flex items-center justify-center text-[#D7FF00]">
          <Shield size={13} />
        </div>
        <span className="text-[10px] font-mono uppercase tracking-wider text-[#888888] font-bold">
          {category}
        </span>
      </div>
    </div>
  );

  return (
    <section
      id="blog"
      className="min-h-[100dvh] lg:min-h-[calc(100vh-4rem)] pt-10 pb-12 lg:pt-6 lg:pb-4 bg-[#080909] relative flex flex-col justify-start scroll-mt-16 border-t border-[#1a1c1c]"
    >
      <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10">

        {/* 1. COMPACT BLOG HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-4 lg:mb-3 pb-3 border-b border-[#303030]/60">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 bg-[#D7FF00] inline-block shadow-[0_0_8px_rgba(215,255,0,0.8)] rounded-[1px]" />
              <span className="text-[#D7FF00] text-xs font-bold tracking-[0.2em] uppercase font-mono">
                PUBLICATIONS &amp; INSIGHTS
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5 leading-tight">
              <span>LATEST WRITINGS</span>
              <BookOpen size={22} className="text-[#D7FF00] hidden sm:inline" />
            </h2>
            <p className="text-[#A5A5A5] text-xs sm:text-sm mt-0.5 font-medium">
              Technical Research, Security Insights, CTF Writeups &amp; Practical Tutorials.
            </p>
          </div>

          {/* Dynamic Total Publication Counter Badge */}
          <div className="bg-[#111313] border border-[#303030] rounded-lg px-3 py-1.5 flex items-center gap-2.5 self-start sm:self-auto flex-shrink-0">
            <div className="w-7 h-7 rounded bg-[#080909] border border-[#252525] flex items-center justify-center text-[#D7FF00]">
              <Flame size={14} />
            </div>
            <div>
              <span className="text-[9px] font-mono text-[#777777] uppercase tracking-wider block">
                Total Articles
              </span>
              <span className="text-xs sm:text-sm font-extrabold font-mono text-white">
                {allPosts.length} Publications
              </span>
            </div>
          </div>
        </div>

        {/* 2. COMPACT SINGLE-ROW CATEGORY FILTERS & SEARCH TOOLBAR */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5 mb-4 lg:mb-3">
          {/* Category Filter Pills */}
          <div className="flex flex-nowrap items-center gap-1 min-w-0 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            {blogCategories.map((category) => {
              const isSelected = activeCategory === category;
              const count = categoryCounts[category] ?? 0;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleCategoryChange(category)}
                  className={`text-[10px] xl:text-[11px] font-mono px-2 xl:px-2.5 py-1 rounded-md whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1 shrink-0 ${
                    isSelected
                      ? 'bg-[#D7FF00] text-black font-extrabold shadow-[0_0_12px_rgba(215,255,0,0.3)]'
                      : 'bg-[#111313] text-[#A5A5A5] border border-[#303030] hover:text-white hover:border-[#D7FF00]/40'
                  }`}
                  aria-pressed={isSelected}
                >
                  <span>{category}</span>
                  <span
                    className={`text-[9px] px-1 rounded font-bold ${
                      isSelected
                        ? 'bg-black/20 text-black'
                        : 'bg-[#080909] text-[#777777] border border-[#202020]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Compact Search Bar */}
          <div className="relative w-full lg:w-48 xl:w-56 flex-shrink-0">
            <Search
              size={13}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#777777] pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search articles..."
              className="w-full bg-[#111313] border border-[#303030] focus:border-[#D7FF00] rounded-lg pl-8 pr-7 py-1 text-xs font-mono text-white placeholder-[#666666] outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#777777] hover:text-white p-0.5 rounded transition-colors"
                aria-label="Clear search"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* 3. SLEEK COMPACT FEATURED ARTICLE (HORIZONTAL BANNER) */}
        {featuredArticle && (
          <div className="mb-3.5 lg:mb-3">
            <div
              onClick={() => setSelectedPost(featuredArticle)}
              className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl overflow-hidden group cursor-pointer transition-all duration-200 flex flex-col sm:flex-row items-stretch"
            >
              {/* Cover Thumbnail */}
              <div className="sm:w-52 md:w-60 lg:w-64 sm:min-w-[190px] h-28 sm:h-auto relative bg-[#0a0c0c] flex-shrink-0 overflow-hidden">
                {featuredArticle.featuredImage ? (
                  <img
                    src={featuredArticle.featuredImage}
                    alt={featuredArticle.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                ) : (
                  renderCompactCoverPlaceholder(featuredArticle.category)
                )}
                <div className="absolute inset-0 bg-gradient-to-t sm:bg-gradient-to-r from-black/70 via-transparent to-transparent pointer-events-none" />

                {/* Featured Badge */}
                <div className="absolute top-2 left-2 z-10">
                  <span className="text-[9px] font-mono font-extrabold px-2 py-0.5 rounded bg-[#D7FF00] text-black shadow-sm flex items-center gap-1 uppercase tracking-wider">
                    <Sparkles size={10} />
                    <span>Featured Article</span>
                  </span>
                </div>
              </div>

              {/* Featured Details Container */}
              <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[#080909] text-[#D7FF00] border border-[#252525]">
                      {featuredArticle.category}
                    </span>
                    <span className="text-[10px] font-mono text-[#777777] flex items-center gap-1">
                      <Calendar size={11} className="text-[#A5A5A5]" />
                      {featuredArticle.date}
                    </span>
                    <span className="text-[10px] font-mono text-[#777777]">&bull;</span>
                    <span className="text-[10px] font-mono text-[#777777] flex items-center gap-1">
                      <Clock size={11} className="text-[#A5A5A5]" />
                      {featuredArticle.readTime}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-white group-hover:text-[#D7FF00] transition-colors leading-snug line-clamp-1">
                    {featuredArticle.title}
                  </h3>
                  <p className="text-xs text-[#A5A5A5] line-clamp-2 mt-0.5 leading-relaxed">
                    {featuredArticle.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 mt-1.5 border-t border-[#202020]">
                  <div className="flex flex-wrap gap-1">
                    {featuredArticle.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] font-mono text-[#888888] bg-[#080909] border border-[#202020] px-1.5 py-0.2 rounded"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    {featuredArticle.externalUrl && (
                      <a
                        href={featuredArticle.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[10px] font-mono text-[#A5A5A5] hover:text-white flex items-center gap-1 transition-colors"
                      >
                        <span>Source</span>
                        <ExternalLink size={10} className="text-[#D7FF00]" />
                      </a>
                    )}
                    <span className="text-[11px] font-mono text-[#D7FF00] font-bold flex items-center gap-1 group-hover:underline">
                      <span>Read Article</span>
                      <ArrowUpRight size={12} strokeWidth={2.5} />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. COMPACT 2-COLUMN ARTICLE CARDS GRID (EXACTLY 4 INITIAL) */}
        {filteredPosts.length === 0 ? (
          /* Empty State */
          <div className="text-center py-12 px-4 bg-[#111313] border border-dashed border-[#303030] rounded-xl">
            <BookOpen size={30} className="text-[#555555] mx-auto mb-2" />
            <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
              No Articles Found
            </h3>
            <p className="text-xs text-[#888888] font-mono mt-0.5">
              No publications match &ldquo;{searchQuery || activeCategory}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="mt-3 px-3.5 py-1 bg-[#D7FF00] text-black font-bold font-mono text-xs rounded hover:bg-[#cbf500] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              {displayedRegularArticles.map((post) => (
                <article
                  key={post.id}
                  onClick={() => setSelectedPost(post)}
                  className="bg-[#111313] border border-[#303030] hover:border-[#D7FF00]/50 rounded-xl overflow-hidden flex flex-col justify-between hover:shadow-[0_0_16px_rgba(215,255,0,0.08)] transition-all duration-200 group cursor-pointer"
                  tabIndex={0}
                  role="button"
                  aria-label={`Read article: ${post.title}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPost(post);
                    }
                  }}
                >
                  {/* Compact Cover Thumbnail (~96px height) */}
                  <div className="relative h-24 w-full bg-[#0a0c0c] overflow-hidden flex-shrink-0">
                    {post.featuredImage ? (
                      <img
                        src={post.featuredImage}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      />
                    ) : (
                      renderCompactCoverPlaceholder(post.category)
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#111313] via-transparent to-transparent pointer-events-none" />

                    {/* Top Badges */}
                    <div className="absolute top-2 left-2 z-10">
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[#D7FF00] border border-[#303030]">
                        {post.category}
                      </span>
                    </div>

                    <div className="absolute top-2 right-2 z-10">
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-black/80 backdrop-blur-md text-[#A5A5A5] border border-[#303030] flex items-center gap-1">
                        <Clock size={10} className="text-[#D7FF00]" />
                        <span>{post.readTime}</span>
                      </span>
                    </div>
                  </div>

                  {/* Compact Card Content */}
                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#777777] mb-1">
                        <Calendar size={11} className="text-[#A5A5A5]" />
                        <span>{post.date}</span>
                      </div>

                      <h3 className="text-sm font-bold text-white group-hover:text-[#D7FF00] transition-colors leading-snug line-clamp-1">
                        {post.title}
                      </h3>

                      <p className="text-xs text-[#A5A5A5] line-clamp-2 mt-1 leading-relaxed">
                        {post.summary}
                      </p>
                    </div>

                    <div>
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {post.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="text-[9px] font-mono text-[#888888] bg-[#080909] border border-[#202020] px-1.5 py-0.2 rounded"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>

                      {/* Action Bar Footer */}
                      <div className="mt-2 pt-1.5 border-t border-[#202020] flex items-center justify-between text-xs">
                        <span className="text-[11px] font-mono text-[#D7FF00] font-bold flex items-center gap-1 group-hover:underline">
                          <span>Read Article</span>
                          <ArrowUpRight size={12} />
                        </span>

                        <button
                          type="button"
                          onClick={(e) => handleShare(post, e)}
                          className="text-[11px] font-mono text-[#777777] hover:text-[#D7FF00] flex items-center gap-1 p-0.5 rounded transition-colors"
                          aria-label="Share article"
                        >
                          {copiedSlug === post.slug ? (
                            <>
                              <Check size={11} className="text-[#D7FF00]" />
                              <span className="text-[#D7FF00]">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Share2 size={11} />
                              <span>Share</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* 5. COMPACT "VIEW MORE ARTICLES" / "SHOW LESS" BUTTON */}
            {hasMore && (
              <div className="mt-4 lg:mt-3 flex justify-center">
                <button
                  type="button"
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#111313] border border-[#303030] hover:border-[#D7FF00] text-xs font-mono font-bold text-white hover:text-[#D7FF00] hover:shadow-[0_0_16px_rgba(215,255,0,0.2)] transition-all duration-200 cursor-pointer shadow-md group"
                  aria-expanded={isExpanded}
                >
                  <span>
                    {isExpanded
                      ? 'Show Less'
                      : `View More Articles (+${remainingCount})`}
                  </span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>
            )}
          </div>
        )}

      </div>

      {/* 6. ARTICLE READER MODAL (FULL ARTICLE DETAIL) */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-fadeIn select-none"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="bg-[#111313] border border-[#303030] rounded-xl max-w-3xl w-full p-5 sm:p-8 relative max-h-[90vh] overflow-y-auto shadow-2xl space-y-5 my-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#303030]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#080909] text-[#D7FF00] border border-[#303030] font-bold">
                  {selectedPost.category}
                </span>
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#777777]">
                  <Clock size={12} className="text-[#A5A5A5]" />
                  {selectedPost.readTime}
                </span>
                <span className="text-[11px] font-mono text-[#777777]">&bull;</span>
                <span className="flex items-center gap-1 text-[11px] font-mono text-[#777777]">
                  <Calendar size={12} className="text-[#A5A5A5]" />
                  {selectedPost.date}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="text-[#A5A5A5] hover:text-white p-1 rounded-lg hover:bg-[#1f2222] transition-colors"
                aria-label="Close reader"
              >
                <X size={18} />
              </button>
            </div>

            {/* Article Headline */}
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                {selectedPost.title}
              </h3>
              <div className="flex items-center gap-2 text-xs font-mono text-[#777777] mt-2">
                <span className="text-white font-medium">By MD. Shorif Mia</span>
                <span>•</span>
                <span>Cybersecurity Researcher</span>
              </div>
            </div>

            {/* Article Cover Image (if present) */}
            {selectedPost.featuredImage && (
              <div className="h-44 sm:h-64 w-full rounded-lg overflow-hidden bg-[#080909] border border-[#303030]">
                <img
                  src={selectedPost.featuredImage}
                  alt={selectedPost.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Summary Blockquote */}
            {selectedPost.summary && (
              <div className="p-3.5 rounded-lg bg-[#080909] border-l-2 border-[#D7FF00] text-xs sm:text-sm text-[#D0D0D0] italic leading-relaxed">
                {selectedPost.summary}
              </div>
            )}

            {/* Article Paragraphs */}
            <div className="space-y-3.5 text-xs sm:text-sm text-[#D0D0D0] leading-relaxed">
              {Array.isArray(selectedPost.content) && selectedPost.content.length > 0 ? (
                selectedPost.content.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))
              ) : (
                <p>{selectedPost.summary}</p>
              )}
            </div>

            {/* External URL Action (if present) */}
            {selectedPost.externalUrl && (
              <div className="p-3 rounded-lg bg-[#151915] border border-[#D7FF00]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="text-xs font-mono text-[#D0D0D0]">
                  This article is published on an external platform.
                </div>
                <a
                  href={selectedPost.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-[#D7FF00] text-black font-extrabold text-xs font-mono rounded hover:bg-[#cbf500] transition-colors inline-flex items-center gap-1.5 flex-shrink-0"
                >
                  <span>Read on External Source</span>
                  <ExternalLink size={12} strokeWidth={2.5} />
                </a>
              </div>
            )}

            {/* Tags & Action Footer */}
            <div className="pt-4 border-t border-[#303030] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Tag size={12} className="text-[#D7FF00]" />
                {selectedPost.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[11px] font-mono bg-[#080909] border border-[#303030] text-[#A5A5A5] px-2 py-0.5 rounded"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleShare(selectedPost)}
                  className="px-3 py-1.5 border border-[#303030] hover:border-[#D7FF00] text-xs font-mono text-[#A5A5A5] hover:text-white rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  {copiedSlug === selectedPost.slug ? (
                    <>
                      <Check size={12} className="text-[#D7FF00]" />
                      <span className="text-[#D7FF00]">Link Copied!</span>
                    </>
                  ) : (
                    <>
                      <Share2 size={12} />
                      <span>Share</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="bg-[#D7FF00] text-black font-extrabold text-xs font-mono px-4 py-1.5 rounded-lg hover:bg-[#cbf500] transition-colors"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
