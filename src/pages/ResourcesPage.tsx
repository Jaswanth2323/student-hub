import { useState, useMemo } from 'react';
import { Search, Bookmark, ExternalLink, Clock, BookOpen } from 'lucide-react';
import { LEARNING_RESOURCES, RESOURCE_CATEGORIES } from '../data/resources';
import { useApp } from '../context/AppContext';
import { PageHeader, EmptyState } from '../components/ui/Common';
import { safeUrl } from '../lib/utils';

export function ResourcesPage() {
  const { workspace, toggleBookmark, markResourceViewed } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [tab, setTab] = useState<'all' | 'saved' | 'recent'>('all');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LEARNING_RESOURCES.filter((res) => {
      if (tab === 'saved' && !workspace.bookmarks.includes(res.id)) return false;
      if (tab === 'recent' && !workspace.recentlyViewed.includes(res.id)) return false;
      if (category !== 'All' && res.category !== category) return false;
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.description.toLowerCase().includes(q) ||
        res.provider.toLowerCase().includes(q) ||
        res.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [query, category, tab, workspace.bookmarks, workspace.recentlyViewed]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Learn"
        title="Learning & Resources Library"
        subtitle="Curated, verified, free-first educational portals for school, engineering, programming, and competitive exams."
      />

      {/* Tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-fit rounded-xl border p-1" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
          {[
            { id: 'all', label: `All (${LEARNING_RESOURCES.length})` },
            { id: 'saved', label: `Saved (${workspace.bookmarks.length})` },
            { id: 'recent', label: `Recent (${workspace.recentlyViewed.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as 'all' | 'saved' | 'recent')}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition"
              style={
                tab === item.id
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses, docs, NCERT, Python..."
            className="sh-input pl-9"
          />
        </div>
      </div>

      {/* Category Chips — horizontal swipe strip on mobile */}
      <div className="h-scroll-strip">
        {RESOURCE_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              borderColor: category === cat ? 'var(--accent)' : 'var(--border)',
              backgroundColor: category === cat ? 'var(--accent-soft)' : 'var(--surface-solid)',
              color: category === cat ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={tab === 'recent' ? Clock : BookOpen}
          title={tab === 'saved' ? 'No bookmarked resources yet' : 'No resources found'}
          description={
            tab === 'saved'
              ? 'Click the bookmark icon on any resource card to build your personal study shelf.'
              : 'Try clearing your search term or selecting a different category.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((res) => {
            const saved = workspace.bookmarks.includes(res.id);
            return (
              <article key={res.id} className="glass-card glass-card-hover flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                      >
                        {res.category}
                      </span>
                      <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                        {res.level}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(res.id, res.title)}
                      className="rounded-lg p-1.5 transition hover:bg-[var(--surface-subtle)]"
                      aria-label={saved ? `Remove ${res.title} bookmark` : `Bookmark ${res.title}`}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={saved ? 'var(--accent)' : 'none'}
                        color={saved ? 'var(--accent)' : 'var(--text-muted)'}
                      />
                    </button>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{res.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {res.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {res.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)]"
                        style={{ borderColor: 'var(--border)' }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t pt-3.5" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-xs font-medium text-[var(--text-muted)]">{res.provider}</span>
                  <a
                    href={safeUrl(res.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => markResourceViewed(res.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    Visit Portal
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
