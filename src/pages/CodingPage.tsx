import { useState, useMemo } from 'react';
import { CheckCircle2, Circle, Copy, ExternalLink, Map, Info } from 'lucide-react';
import { CODING_TOPICS, CODING_TRACKS, ROADMAPS } from '../data/coding';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/Common';
import { safeUrl } from '../lib/utils';

export function CodingPage() {
  const { workspace, toggleCodingTopic } = useApp();
  const { showToast } = useToast();
  const [track, setTrack] = useState<string>('All');
  const [level, setLevel] = useState<string>('All');

  const filtered = useMemo(
    () =>
      CODING_TOPICS.filter((t) => {
        if (track !== 'All' && t.track !== track) return false;
        if (level !== 'All' && t.level !== level) return false;
        return true;
      }),
    [track, level]
  );

  const completedCount = workspace.codingProgress.length;
  const pct = Math.round((completedCount / CODING_TOPICS.length) * 100);

  const copySnippet = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast('Code snippet copied.', 'success');
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Learn"
        title="Coding & DSA Hub"
        subtitle="Structured guides, real code examples, and beginner-to-advanced roadmaps across Python, Java, C, C++, JavaScript, SQL, and DSA."
        actions={
          <div className="glass-card flex items-center gap-3 px-4 py-2 text-xs">
            <span className="font-semibold text-[var(--text)]">
              Progress: {completedCount}/{CODING_TOPICS.length}
            </span>
            <div className="h-2 w-24 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: 'var(--success)' }} />
            </div>
            <span className="font-bold" style={{ color: 'var(--success)' }}>{pct}%</span>
          </div>
        }
      />

      {/* Transparent execution note */}
      <div
        className="flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-xs text-[var(--text-secondary)]"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
      >
        <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
        <span>
          Code snippets below are curated study examples (this app does not claim to run an in-browser compiler). Use each topic’s verified practice link (LeetCode, HackerRank, SQLBolt, MDN) to compile and submit interactively.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-scroll-strip">
          {CODING_TRACKS.map((tr) => (
            <button
              key={tr}
              type="button"
              onClick={() => setTrack(tr)}
              className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
              style={{
                borderColor: track === tr ? 'var(--accent)' : 'var(--border)',
                backgroundColor: track === tr ? 'var(--accent-soft)' : 'var(--surface-solid)',
                color: track === tr ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              {tr}
            </button>
          ))}
        </div>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          className="sh-select w-full sm:w-44"
          aria-label="Filter by difficulty level"
        >
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>

      {/* Topic cards */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((topic) => {
          const done = workspace.codingProgress.includes(topic.id);
          return (
            <article key={topic.id} className="glass-card flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                    >
                      {topic.track}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        topic.level === 'Beginner'
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : topic.level === 'Advanced'
                            ? 'bg-red-500/15 text-red-600 dark:text-red-400'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {topic.level}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleCodingTopic(topic.id, topic.title)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition"
                    style={
                      done
                        ? { backgroundColor: 'var(--success-soft)', color: 'var(--success)' }
                        : { backgroundColor: 'var(--surface-subtle)', color: 'var(--text-muted)' }
                    }
                  >
                    {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Circle className="h-3.5 w-3.5" />}
                    {done ? 'Completed' : 'Mark Done'}
                  </button>
                </div>

                <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{topic.title}</h3>
                <p className="mt-1 text-sm text-[var(--text-muted)]">{topic.summary}</p>

                <ul className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
                  {topic.keyPoints.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 overflow-hidden rounded-2xl border bg-slate-950 text-slate-100" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-[11px] text-slate-400">
                    <span>Reference Example</span>
                    <button
                      type="button"
                      onClick={() => void copySnippet(topic.exampleCode)}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      <Copy className="h-3 w-3" /> Copy
                    </button>
                  </div>
                  <pre className="overflow-x-auto p-3.5 text-xs leading-relaxed">
                    <code>{topic.exampleCode}</code>
                  </pre>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <a
                  href={safeUrl(topic.practiceUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
                  style={{ color: 'var(--accent-text)' }}
                >
                  {topic.practiceLabel}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Roadmaps */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center gap-2">
          <Map className="h-5 w-5" style={{ color: 'var(--accent)' }} />
          <h2 className="text-lg font-bold text-[var(--text)]">Structured Learning Roadmaps</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {ROADMAPS.map((rm) => (
            <div key={rm.id} className="glass-card p-5">
              <h3 className="text-sm font-bold text-[var(--text)]">{rm.title}</h3>
              <ol className="mt-3 space-y-2 text-xs text-[var(--text-secondary)]">
                {rm.steps.map((s, idx) => (
                  <li key={s} className="flex items-start gap-2.5">
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: 'var(--accent)' }}
                    >
                      {idx + 1}
                    </span>
                    <span className="pt-0.5">{s}</span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
