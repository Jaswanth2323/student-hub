import { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Lightbulb,
  AlertTriangle,
  Search,
  BookOpen,
  Terminal,
  Eye,
  EyeOff,
  ArrowLeft,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  CURRICULUM_TRACKS,
  TRACK_GROUPS,
  ALL_LESSONS,
  getTrackLessons,
  type CurriculumTrack,
  type TrackGroup,
} from '../data/curriculum';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/Common';
import { cn } from '../lib/utils';

// Safe inline renderer for **bold** and `code` tokens (no dangerouslySetInnerHTML)
function renderRichText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded-md px-1.5 py-0.5 font-mono text-[0.88em] font-medium"
          style={{ backgroundColor: 'var(--surface-subtle)', color: 'var(--accent-text)' }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

export function CodingPage() {
  const { workspace, toggleCodingTopic } = useApp();
  const { showToast } = useToast();

  const [groupFilter, setGroupFilter] = useState<'All' | TrackGroup>('All');
  const [selectedTrackId, setSelectedTrackId] = useState<string>('python');
  const [expandedWeeks, setExpandedWeeks] = useState<Record<string, boolean>>({ 'python-w1': true, 'python-w2': true });
  const [activeLessonId, setActiveLessonId] = useState<string>('py-w1-1');
  const [mobileView, setMobileView] = useState<'outline' | 'reader'>('outline');
  const [showSolution, setShowSolution] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const visibleTracks = useMemo(
    () =>
      groupFilter === 'All'
        ? CURRICULUM_TRACKS
        : CURRICULUM_TRACKS.filter((t) => t.group === groupFilter),
    [groupFilter]
  );

  const selectedTrack: CurriculumTrack = useMemo(
    () =>
      CURRICULUM_TRACKS.find((t) => t.id === selectedTrackId) || CURRICULUM_TRACKS[0],
    [selectedTrackId]
  );

  const trackLessons = useMemo(() => getTrackLessons(selectedTrack), [selectedTrack]);

  // Global search across ALL tracks & lessons when query is non-empty
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return ALL_LESSONS.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.summary.toLowerCase().includes(q) ||
        l.trackName.toLowerCase().includes(q) ||
        l.weekTitle.toLowerCase().includes(q) ||
        l.explanation.some((p) => p.toLowerCase().includes(q))
    ).slice(0, 12);
  }, [searchQuery]);

  const activeLesson = useMemo(() => {
    return (
      ALL_LESSONS.find((l) => l.id === activeLessonId) ||
      trackLessons[0] ||
      ALL_LESSONS[0]
    );
  }, [activeLessonId, trackLessons]);

  const activeTrackForLesson = useMemo(
    () => CURRICULUM_TRACKS.find((t) => t.id === activeLesson.trackId) || selectedTrack,
    [activeLesson, selectedTrack]
  );

  const activeTrackLessons = useMemo(
    () => getTrackLessons(activeTrackForLesson),
    [activeTrackForLesson]
  );

  const activeLessonIndex = activeTrackLessons.findIndex((l) => l.id === activeLesson.id);
  const prevLesson = activeLessonIndex > 0 ? activeTrackLessons[activeLessonIndex - 1] : null;
  const nextLesson =
    activeLessonIndex >= 0 && activeLessonIndex < activeTrackLessons.length - 1
      ? activeTrackLessons[activeLessonIndex + 1]
      : null;

  useEffect(() => {
    setShowSolution(false);
  }, [activeLessonId]);

  const handleSelectTrack = (track: CurriculumTrack) => {
    setSelectedTrackId(track.id);
    setSearchQuery('');
    const firstWeekKey = `${track.id}-w${track.weeks[0].week}`;
    setExpandedWeeks((prev) => ({ ...prev, [firstWeekKey]: true }));
    const firstLesson = track.weeks[0].lessons[0];
    if (firstLesson) {
      setActiveLessonId(firstLesson.id);
    }
    setMobileView('outline');
  };

  const openLesson = (lessonId: string, trackId?: string) => {
    if (trackId && trackId !== selectedTrackId) {
      setSelectedTrackId(trackId);
      const tr = CURRICULUM_TRACKS.find((t) => t.id === trackId);
      const les = ALL_LESSONS.find((l) => l.id === lessonId);
      if (tr && les) {
        setExpandedWeeks((prev) => ({ ...prev, [`${tr.id}-w${les.week}`]: true }));
      }
    }
    setActiveLessonId(lessonId);
    setSearchQuery('');
    setMobileView('reader');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const toggleWeek = (key: string) => {
    setExpandedWeeks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Copied to clipboard.', 'success');
    } catch {
      showToast('Could not copy automatically.', 'error');
    }
  };

  const validProgressIds = useMemo(() => {
    const idSet = new Set(ALL_LESSONS.map((l) => l.id));
    return workspace.codingProgress.filter((id) => idSet.has(id));
  }, [workspace.codingProgress]);

  const trackDoneCount = trackLessons.filter((l) =>
    workspace.codingProgress.includes(l.id)
  ).length;
  const trackPct = trackLessons.length
    ? Math.round((trackDoneCount / trackLessons.length) * 100)
    : 0;

  const overallPct = ALL_LESSONS.length
    ? Math.round((validProgressIds.length / ALL_LESSONS.length) * 100)
    : 0;

  const isLessonDone = workspace.codingProgress.includes(activeLesson.id);

  const levelBadgeClass = (lvl: string) =>
    lvl === 'Beginner'
      ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
      : lvl === 'Advanced'
        ? 'bg-red-500/12 text-red-600 dark:text-red-400'
        : 'bg-amber-500/12 text-amber-700 dark:text-amber-400';

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        badge="Self-Contained Academy"
        title="Coding, CS & Tech Stacks"
        subtitle={`Learn everything directly inside Student Hub — week-by-week from basics to advanced across ${CURRICULUM_TRACKS.length} languages & IT stacks (${ALL_LESSONS.length} guided lessons with examples, outputs, and solutions).`}
        actions={
          <div className="glass-card flex items-center gap-3 px-4 py-2 text-xs">
            <span className="font-semibold text-[var(--text)]">
              All Tracks: {validProgressIds.length}/{ALL_LESSONS.length}
            </span>
            <div className="h-2 w-20 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${overallPct}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
            <span className="font-bold" style={{ color: 'var(--accent-text)' }}>
              {overallPct}%
            </span>
          </div>
        }
      />

      {/* Group filter + instant search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-scroll-strip">
          {(['All', ...TRACK_GROUPS] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupFilter(g)}
              className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold transition"
              style={{
                borderColor: groupFilter === g ? 'var(--accent)' : 'var(--border)',
                backgroundColor: groupFilter === g ? 'var(--accent-soft)' : 'var(--surface-solid)',
                color: groupFilter === g ? 'var(--accent-text)' : 'var(--text-secondary)',
              }}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any concept (loops, Docker, SAP, RAG)…"
            className="sh-input pl-9"
          />
          {searchQuery.trim() && (
            <div
              className="absolute left-0 right-0 top-full z-40 mt-1.5 max-h-72 overflow-y-auto rounded-2xl border p-2 shadow-xl"
              style={{
                backgroundColor: 'var(--surface-solid)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {searchResults.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                  No lessons matching “{searchQuery}”.
                </p>
              ) : (
                searchResults.map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => openLesson(res.id, res.trackId)}
                    className="flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left transition hover:bg-[var(--surface-subtle)]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-[var(--text)]">
                        {res.title}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {res.trackName} · Week {res.week} · {res.level}
                      </div>
                    </div>
                    <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Track Selector Strip (Python, Java, C, C++, JS, TS, SQL, DSA, Interview, DevOps, AI & GenAI, SAP, Cloud, Cybersecurity) */}
      <div className="h-scroll-strip">
        {visibleTracks.map((tr) => {
          const active = selectedTrack.id === tr.id;
          const tLessons = getTrackLessons(tr);
          const doneInTrack = tLessons.filter((l) =>
            workspace.codingProgress.includes(l.id)
          ).length;
          return (
            <button
              key={tr.id}
              type="button"
              onClick={() => handleSelectTrack(tr)}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border)',
                backgroundColor: active ? 'var(--accent)' : 'var(--surface-solid)',
                color: active ? 'var(--bg-elevated)' : 'var(--text)',
                boxShadow: active ? 'var(--shadow-sm)' : 'var(--shadow-xs)',
              }}
            >
              <span>{tr.name}</span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[10px] font-bold"
                style={{
                  backgroundColor: active ? 'rgba(255,255,255,0.22)' : 'var(--surface-subtle)',
                  color: active ? 'var(--bg-elevated)' : 'var(--text-muted)',
                }}
              >
                {doneInTrack}/{tLessons.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Track Summary Card */}
      <div
        className={cn(
          'glass-card p-5',
          mobileView === 'reader' && 'hidden lg:block'
        )}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                {selectedTrack.group}
              </span>
              <span className="text-xs text-[var(--text-muted)]">
                {selectedTrack.weeks.length} Weeks · {trackLessons.length} Lessons · In-App Explanations
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text)]">
              {selectedTrack.name} Mastery Path
            </h2>
            <p className="mt-0.5 text-sm text-[var(--text-muted)]">{selectedTrack.tagline}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              <strong>Ideal for:</strong> {selectedTrack.audience}
            </p>
          </div>
          <div className="shrink-0 sm:w-48">
            <div className="mb-1 flex items-center justify-between text-xs font-semibold">
              <span className="text-[var(--text-muted)]">Track Progress</span>
              <span style={{ color: 'var(--accent-text)' }}>{trackPct}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{ width: `${trackPct}%`, backgroundColor: 'var(--accent)' }}
              />
            </div>
            <div className="mt-1 text-[11px] text-[var(--text-muted)]">
              {trackDoneCount} of {trackLessons.length} lessons completed
            </div>
          </div>
        </div>
      </div>

      {/* Main Split Learning Workspace: Week-by-Week Hierarchy | In-App Lesson Reader */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Week-by-Week Accordion Outline */}
        <div
          className={cn(
            'space-y-3 lg:col-span-5 xl:col-span-4',
            mobileView === 'reader' && 'hidden lg:block'
          )}
        >
          {selectedTrack.weeks.map((wk) => {
            const wkKey = `${selectedTrack.id}-w${wk.week}`;
            const expanded = Boolean(expandedWeeks[wkKey]);
            const wkDone = wk.lessons.filter((l) =>
              workspace.codingProgress.includes(l.id)
            ).length;
            return (
              <div key={wkKey} className="glass-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleWeek(wkKey)}
                  className="flex w-full items-start justify-between gap-3 p-4 text-left transition hover:bg-[var(--surface-subtle)]"
                  aria-expanded={expanded}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                      >
                        Week {wk.week}
                      </span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${levelBadgeClass(wk.level)}`}>
                        {wk.level}
                      </span>
                      <span className="text-[11px] font-medium text-[var(--text-muted)]">
                        {wkDone}/{wk.lessons.length} done
                      </span>
                    </div>
                    <div className="mt-1.5 text-sm font-semibold text-[var(--text)]">
                      {wk.title}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">{wk.goal}</p>
                  </div>
                  {expanded ? (
                    <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  ) : (
                    <ChevronRight className="mt-1 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                  )}
                </button>

                {expanded && (
                  <div className="divide-y border-t" style={{ borderColor: 'var(--border)' }}>
                    {wk.lessons.map((lesson) => {
                      const done = workspace.codingProgress.includes(lesson.id);
                      const isActive = activeLesson.id === lesson.id;
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => openLesson(lesson.id, selectedTrack.id)}
                          className="flex w-full items-start gap-3 px-4 py-3 text-left transition"
                          style={{
                            backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                          }}
                        >
                          {done ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                          ) : (
                            <Circle
                              className="mt-0.5 h-4 w-4 shrink-0"
                              style={{ color: isActive ? 'var(--accent-text)' : 'var(--text-muted)' }}
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div
                              className="text-xs font-semibold leading-snug"
                              style={{ color: isActive ? 'var(--accent-text)' : 'var(--text)' }}
                            >
                              {wk.week}.{lesson.order} {lesson.title}
                            </div>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                              <span>{lesson.readTime}</span>
                              <span>·</span>
                              <span>{lesson.level}</span>
                            </div>
                          </div>
                          <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Self-Contained Lesson Reader */}
        <article
          className={cn(
            'glass-card lg:col-span-7 xl:col-span-8 lg:sticky lg:top-20 lg:self-start p-5 sm:p-7 space-y-5',
            mobileView === 'outline' && 'hidden lg:block'
          )}
        >
          {/* Mobile Back Button */}
          <button
            type="button"
            onClick={() => setMobileView('outline')}
            className="inline-flex items-center gap-1.5 rounded-xl px-2 py-1 text-xs font-semibold lg:hidden"
            style={{ color: 'var(--accent-text)', backgroundColor: 'var(--accent-soft)' }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {selectedTrack.name} Weeks
          </button>

          {/* Lesson Header */}
          <div className="flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-start sm:justify-between" style={{ borderColor: 'var(--border)' }}>
            <div>
              <div className="mb-1.5 flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                >
                  {activeLesson.trackName} · Week {activeLesson.week}.{activeLesson.order}
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${levelBadgeClass(activeLesson.level)}`}>
                  {activeLesson.level}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
                  <Clock className="h-3 w-3" /> {activeLesson.readTime}
                </span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-[var(--text)] sm:text-2xl">
                {activeLesson.title}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">{renderRichText(activeLesson.summary)}</p>
            </div>

            <button
              type="button"
              onClick={() => toggleCodingTopic(activeLesson.id, activeLesson.title)}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition active:scale-95"
              style={
                isLessonDone
                  ? {
                      borderColor: 'var(--success)',
                      backgroundColor: 'var(--success-soft)',
                      color: 'var(--success)',
                    }
                  : {
                      borderColor: 'var(--border-strong)',
                      backgroundColor: 'var(--surface-solid)',
                      color: 'var(--text)',
                    }
              }
            >
              {isLessonDone ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
              {isLessonDone ? 'Completed' : 'Mark Complete'}
            </button>
          </div>

          {/* Concept Explanation */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <BookOpen className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              Concept Explained
            </div>
            {activeLesson.explanation.map((para, i) => (
              <p key={i} className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {renderRichText(para)}
              </p>
            ))}
          </section>

          {/* Real-World Analogy */}
          {activeLesson.analogy && (
            <div
              className="flex items-start gap-3 rounded-2xl border p-4"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--accent-soft)',
              }}
            >
              <Lightbulb className="mt-0.5 h-4.5 w-4.5 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <div className="text-xs leading-relaxed text-[var(--text)]">
                <strong style={{ color: 'var(--accent-text)' }}>Easy Analogy: </strong>
                {renderRichText(activeLesson.analogy)}
              </div>
            </div>
          )}

          {/* Key Takeaways */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Key Takeaways
            </h3>
            <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
              {activeLesson.keyPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                  <span>{renderRichText(pt)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Code / Architecture Example + Expected Output */}
          <section className="overflow-hidden rounded-2xl border bg-[#111315] text-zinc-100" style={{ borderColor: 'var(--border)' }}>
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Terminal className="h-3.5 w-3.5 text-teal-400" />
                {activeLesson.codeLabel || `${activeLesson.trackName} Example`}
              </span>
              <button
                type="button"
                onClick={() => void copyText(activeLesson.code)}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium hover:bg-white/10 hover:text-white"
              >
                <Copy className="h-3 w-3" /> Copy
              </button>
            </div>
            <pre className="overflow-x-auto p-4 text-xs leading-relaxed sm:text-[13px]">
              <code>{activeLesson.code}</code>
            </pre>
            {activeLesson.output && (
              <div className="border-t border-white/10 bg-black/35 px-4 py-3">
                <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-teal-400">
                  Expected Output / Result
                </div>
                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-emerald-300">
                  {activeLesson.output}
                </pre>
              </div>
            )}
          </section>

          {/* Common Mistakes */}
          <section
            className="rounded-2xl border p-4"
            style={{
              borderColor: 'rgba(217, 119, 6, 0.28)',
              backgroundColor: 'var(--warning-soft)',
            }}
          >
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--warning)' }}>
              <AlertTriangle className="h-3.5 w-3.5" />
              Common Mistakes to Avoid
            </div>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--text)]">
              {activeLesson.commonMistakes.map((m) => (
                <li key={m} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: 'var(--warning)' }} />
                  <span>{renderRichText(m)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Practice Challenge with Revealable Solution */}
          <section
            className="rounded-2xl border p-4"
            style={{
              borderColor: 'var(--border-strong)',
              backgroundColor: 'var(--surface-solid)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                <Sparkles className="h-3.5 w-3.5" />
                Try It Yourself
              </div>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="sh-btn-secondary py-1 text-xs min-h-[32px]"
              >
                {showSolution ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                {showSolution ? 'Hide Solution' : 'Show Solution'}
              </button>
            </div>
            <p className="mt-2 text-sm text-[var(--text)]">{renderRichText(activeLesson.practicePrompt)}</p>
            {showSolution && (
              <pre className="mt-3 overflow-x-auto rounded-xl bg-[#111315] p-3.5 text-xs leading-relaxed text-emerald-300">
                <code>{activeLesson.practiceSolution}</code>
              </pre>
            )}
          </section>

          {/* Previous / Next Navigation */}
          <div className="flex items-center justify-between gap-3 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            {prevLesson ? (
              <button
                type="button"
                onClick={() => openLesson(prevLesson.id, prevLesson.trackId)}
                className="sh-btn-secondary text-xs"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="max-w-[140px] truncate sm:max-w-[200px]">{prevLesson.title}</span>
              </button>
            ) : (
              <span />
            )}
            {nextLesson ? (
              <button
                type="button"
                onClick={() => openLesson(nextLesson.id, nextLesson.trackId)}
                className="sh-btn-primary text-xs"
              >
                <span className="max-w-[140px] truncate sm:max-w-[200px]">Next: {nextLesson.title}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                End of {activeLesson.trackName} path!
              </span>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
