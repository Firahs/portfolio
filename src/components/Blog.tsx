'use client';

import { WorkPanel } from './Portfolio';
import { useState, useMemo, useEffect } from 'react';
import { ArrowUpRight, Share2 } from 'lucide-react';
import type { BlogPost } from '../data/blog';
import { Dialog, External, Filter, More, Photo } from './PublicUI';

export default function Blog({ blogPosts: allPosts }: { blogPosts: BlogPost[] }) {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [shareStatus, setShareStatus] = useState('');

  // Reset expansion when category or search query changes
  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setIsExpanded(false);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    setIsExpanded(false);
  };

  // Filter posts based on activeCategory and searchQuery
  const filteredPosts = useMemo(() => {
    return allPosts.filter((post) => {
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;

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

  // Start with the featured article and two recent posts.
  const displayedRegularArticles = isExpanded ? regularArticles : regularArticles.slice(0, 2);

  useEffect(() => {
    const follow = () => {
      const hash = location.hash;
      setSelectedPost(allPosts.find((p) => hash === '#blog-' + encodeURIComponent(p.slug)) ?? null);
    };
    follow();
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, [allPosts]);

  async function share(post: BlogPost) {
    const url = location.origin + '/#blog-' + encodeURIComponent(post.slug);
    try {
      if (navigator.share) await navigator.share({ title: post.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShareStatus('Link copied');
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setShareStatus(url);
    }
  }

  const close = () => {
    if (location.hash.startsWith('#blog-')) history.replaceState(null, '', '#blog');
    setSelectedPost(null);
    setShareStatus('');
  };

  return (
    <WorkPanel id="blog">
      <div className="frame">
        <div className="sectionHead">
          <h2>Writing</h2>
          {!!allPosts.length && (
            <div className="filters">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                aria-label="Search articles"
                placeholder="Search articles"
              />
              <Filter
                label="Article category"
                items={allPosts.map((p) => p.category)}
                value={activeCategory}
                change={handleCategoryChange}
              />
            </div>
          )}
        </div>
        {!featuredArticle && (
          <p>{allPosts.length ? 'No articles match this search.' : 'No articles published yet.'}</p>
        )}
        {featuredArticle &&
          [featuredArticle, ...displayedRegularArticles].map((post) => (
            <button key={post.id} className="articleRow" onClick={() => setSelectedPost(post)}>
              {post.featuredImage && (
                <span className="postThumb">
                  <Photo src={post.featuredImage} alt="" sizes="112px" />
                </span>
              )}
              <span className="rowText">
                <small>{[post.category, post.readTime, post.date].filter(Boolean).join(' · ')}</small>
                <strong>{post.title}</strong>
                <span className="abstract">{post.summary}</span>
              </span>
              <ArrowUpRight size={20} />
            </button>
          ))}
        {regularArticles.length > 2 && (
          <More expanded={isExpanded} toggle={() => setIsExpanded(!isExpanded)} label="articles" />
        )}
      </div>
      {selectedPost && (
        <Dialog title={selectedPost.title} close={close}>
          <p className="meta">
            {[selectedPost.category, selectedPost.readTime, selectedPost.date].filter(Boolean).join(' · ')}
          </p>
          {selectedPost.featuredImage && (
            <div className="media">
              <Photo src={selectedPost.featuredImage} alt="" sizes="660px" />
            </div>
          )}
          <p>{selectedPost.summary}</p>
          {selectedPost.content?.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          <p className="meta">{selectedPost.tags?.join(' · ')}</p>
          <div className="links">
            <External href={selectedPost.externalUrl}>Read original</External>
            <button className="external" onClick={() => share(selectedPost)}>
              <Share2 size={16} /> Share
            </button>
            <span role="status">{shareStatus}</span>
          </div>
        </Dialog>
      )}
    </WorkPanel>
  );
}
