import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Trash2, CheckCircle2, FileEdit, BookOpen, Plus } from 'lucide-react';
import { UPSC_SYLLABUS, UPSC_OFFICIAL_SOURCES } from '../data/upsc';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/Common';
import { formatRelativeTime, safeUrl } from '../lib/utils';

export function UpscPage() {
  const { workspace, toggleUpscTopic, addUpscNote, deleteUpscNote, setUpscDailyGoal } = useApp();
  const [noteTitle, setNoteTitle] = useState('');
  const [notePaper, setNotePaper] = useState('GS Paper I');
  const [noteContent, setNoteContent] = useState('');
  const [answerDraft, setAnswerDraft] = useState('');
  const [wordTarget, setWordTarget] = useState(250);

  const totalTopics = UPSC_SYLLABUS.reduce((acc, p) => acc + p.topics.length, 0);
  const doneTopics = workspace.upscChecked.length;
  const pct = Math.round((doneTopics / totalTopics) * 100);
  const draftWords = answerDraft.trim() ? answerDraft.trim().split(/\s+/).length : 0;

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    addUpscNote({ title: noteTitle.trim(), paper: notePaper, content: noteContent.trim() });
    setNoteTitle('');
    setNoteContent('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Learn"
        title="UPSC & Government Exam Prep"
        subtitle="GS Paper I–IV syllabus tracker, official current-affairs portals, mains answer-writing counter, and personal revision notes."
        actions={
          <Link to="/quizzes?category=UPSC" className="sh-btn-primary">
            Practice Polity / GS Quiz
          </Link>
        }
      />

      {/* Overview Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Syllabus Coverage
          </div>
          <div className="mt-2 text-3xl font-bold text-[var(--text)]">{pct}%</div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: 'var(--success)' }} />
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)]">
            {doneTopics} of {totalTopics} GS topics checked off
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Daily Target Hours
          </div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-3xl font-bold text-[var(--text)]">{workspace.upscDailyGoal}h</span>
            <input
              type="range"
              min={2}
              max={14}
              value={workspace.upscDailyGoal}
              onChange={(e) => setUpscDailyGoal(Number(e.target.value))}
              className="flex-1 accent-teal-700 dark:accent-teal-400"
              aria-label="Daily UPSC study target hours"
            />
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)]">Adjust based on Prelims / Mains phase</div>
        </div>

        <div className="glass-card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Saved Revision Notes
          </div>
          <div className="mt-2 text-3xl font-bold text-[var(--text)]">{workspace.upscNotes.length}</div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)]">Topic summaries linked to GS papers</div>
        </div>
      </div>

      {/* GS Syllabus Tracker */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {UPSC_SYLLABUS.map((paper) => {
          const checkedInPaper = paper.topics.filter((t) =>
            workspace.upscChecked.includes(`${paper.code}:${t}`)
          ).length;
          return (
            <div key={paper.code} className="glass-card p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[var(--text)]">{paper.code}</h2>
                  <p className="text-xs text-[var(--text-muted)]">{paper.title}</p>
                </div>
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                >
                  {checkedInPaper}/{paper.topics.length}
                </span>
              </div>
              <div className="space-y-2">
                {paper.topics.map((topic) => {
                  const key = `${paper.code}:${topic}`;
                  const checked = workspace.upscChecked.includes(key);
                  return (
                    <label
                      key={key}
                      className="flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition hover:bg-[var(--surface-subtle)]"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleUpscTopic(key)}
                        className="h-4 w-4 accent-emerald-600"
                      />
                      <span className={checked ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'}>
                        {topic}
                      </span>
                      {checked && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-500" />}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>

      {/* Answer Writing Practice + Revision Notes */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="glass-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileEdit className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold text-[var(--text)]">Mains Answer Writing Counter</h2>
            </div>
            <select
              value={wordTarget}
              onChange={(e) => setWordTarget(Number(e.target.value))}
              className="sh-select w-auto py-1 text-xs"
            >
              <option value={150}>150 words</option>
              <option value={250}>250 words</option>
              <option value={1000}>Essay (1000w)</option>
            </select>
          </div>
          <textarea
            rows={7}
            value={answerDraft}
            onChange={(e) => setAnswerDraft(e.target.value)}
            placeholder="Draft your structured Mains answer here (Intro → Body with Constitutional/data points → Balanced Conclusion)..."
            className="sh-textarea"
          />
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className={draftWords > wordTarget ? 'font-semibold text-amber-500' : 'text-[var(--text-muted)]'}>
              {draftWords} / {wordTarget} words
            </span>
            <button
              type="button"
              onClick={() => setAnswerDraft('')}
              className="sh-btn-ghost py-1 text-xs"
            >
              Clear Draft
            </button>
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <BookOpen className="h-4.5 w-4.5" style={{ color: 'var(--success)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">Revision Notes</h2>
          </div>
          <form onSubmit={handleSaveNote} className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title"
                className="sh-input sm:col-span-2"
              />
              <select value={notePaper} onChange={(e) => setNotePaper(e.target.value)} className="sh-select">
                {UPSC_SYLLABUS.map((p) => (
                  <option key={p.code} value={p.code}>{p.code}</option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Key facts, articles, committees, or case studies..."
              className="sh-textarea"
            />
            <button type="submit" className="sh-btn-primary text-xs">
              <Plus className="h-3.5 w-3.5" /> Save Note
            </button>
          </form>

          <div className="mt-4 max-h-48 space-y-2 overflow-y-auto">
            {workspace.upscNotes.length === 0 ? (
              <p className="py-4 text-center text-xs text-[var(--text-muted)]">No revision notes saved yet.</p>
            ) : (
              workspace.upscNotes.map((n) => (
                <div key={n.id} className="rounded-xl border p-3 text-xs" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-semibold text-[var(--text)]">{n.title}</span>
                      <span className="ml-2 text-[10px] text-[var(--text-muted)]">
                        {n.paper} · {formatRelativeTime(n.created_at)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteUpscNote(n.id)}
                      className="text-[var(--text-muted)] hover:text-red-500"
                      aria-label={`Delete note ${n.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-1 whitespace-pre-wrap text-[var(--text-secondary)]">{n.content}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Verified Official Current Affairs Sources */}
      <section className="glass-card p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[var(--text)]">
            Official Current Affairs &amp; PYQ Sources
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            We link directly to authentic government &amp; legislative portals — never fabricated news articles.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {UPSC_OFFICIAL_SOURCES.map((src) => (
            <a
              key={src.title}
              href={safeUrl(src.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border p-4 transition hover:border-[var(--accent)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
                  {src.category}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)]" />
              </div>
              <div className="mt-2.5 text-sm font-semibold text-[var(--text)]">{src.title}</div>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{src.description}</p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
