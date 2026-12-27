import { useState, useMemo } from 'react';
import { Bookmark, ExternalLink, ShieldCheck, Globe, Search } from 'lucide-react';
import { OPPORTUNITIES } from '../data/opportunities';
import { useApp } from '../context/AppContext';
import { PageHeader, EmptyState } from '../components/ui/Common';
import { safeUrl } from '../lib/utils';

const OPP_CATEGORIES = [
  'All',
  'Govt Scholarship',
  'Private Scholarship',
  'Internship',
  'Program',
  'Competition',
  'Exam Notification',
] as const;

export function OpportunitiesPage() {
  const { workspace, toggleSavedOpportunity } = useApp();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [savedOnly, setSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OPPORTUNITIES.filter((item) => {
      if (savedOnly && !workspace.savedOpportunities.includes(item.id)) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.eligibility.toLowerCase().includes(q)
      );
    });
  }, [query, category, savedOnly, workspace.savedOpportunities]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Career"
        title="Scholarships & Opportunities"
        subtitle="Indian government scholarships, fellowships, internships, competitions, and exam notifications — clearly tagged as Official Portal vs External Platform."
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSavedOnly((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
            style={{
              borderColor: savedOnly ? 'var(--accent)' : 'var(--border)',
              backgroundColor: savedOnly ? 'var(--accent-soft)' : 'var(--surface-solid)',
              color: savedOnly ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            <Bookmark className="h-3.5 w-3.5" fill={savedOnly ? 'var(--accent)' : 'none'} />
            Saved ({workspace.savedOpportunities.length})
          </button>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="sh-select w-auto"
          >
            {OPP_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search NSP, AICTE, GSoC..."
            className="sh-input pl-9"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No opportunities match your filters"
          description="Clear the search filter or bookmark schemes to track them here."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => {
            const saved = workspace.savedOpportunities.includes(item.id);
            const official = item.verification === 'Official Portal';
            return (
              <article key={item.id} className="glass-card glass-card-hover flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
                        style={{
                          backgroundColor: official ? 'var(--success-soft)' : 'var(--warning-soft)',
                          color: official ? 'var(--success)' : 'var(--warning)',
                        }}
                      >
                        {official ? <ShieldCheck className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                        {item.verification}
                      </span>
                      <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                        {item.category}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedOpportunity(item.id, item.title)}
                      className="rounded-lg p-1.5 hover:bg-[var(--surface-subtle)]"
                      aria-label={saved ? 'Remove saved opportunity' : 'Save opportunity'}
                    >
                      <Bookmark
                        className="h-4 w-4"
                        fill={saved ? 'var(--accent)' : 'none'}
                        color={saved ? 'var(--accent)' : 'var(--text-muted)'}
                      />
                    </button>
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{item.title}</h3>
                  <div className="text-xs font-medium text-[var(--text-muted)]">
                    {item.provider} · {item.audience}
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">{item.description}</p>

                  <div className="mt-3 space-y-1 rounded-xl bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-secondary)]">
                    <div>
                      <strong>Eligibility:</strong> {item.eligibility}
                    </div>
                    <div>
                      <strong>Timeline:</strong> {item.deadlineNote}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <a
                    href={safeUrl(item.url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sh-btn-secondary text-xs"
                  >
                    Open Official Link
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
