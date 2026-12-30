import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Play,
  Timer,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Trophy,
  History,
  ArrowRight,
  ChevronLeft,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { QUIZ_BANK, QUIZ_CATEGORIES } from '../data/quizzes';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/Common';
import { formatRelativeTime, shuffle } from '../lib/utils';
import type { QuizQuestion } from '../types';

type Stage = 'setup' | 'running' | 'result';

const VALID_CATEGORIES = new Set<string>(QUIZ_CATEGORIES);

export function QuizzesPage() {
  const { workspace, recordQuizAttempt } = useApp();
  const [searchParams] = useSearchParams();
  const paramCategory = searchParams.get('category');

  const [stage, setStage] = useState<Stage>('setup');
  const [category, setCategory] = useState<string>(() =>
    paramCategory && VALID_CATEGORIES.has(paramCategory) ? paramCategory : 'All Categories'
  );
  const [difficulty, setDifficulty] = useState<string>('All');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [previousIdsByKey, setPreviousIdsByKey] = useState<Record<string, string[]>>({});
  const [selectionNotice, setSelectionNotice] = useState<string | null>(null);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const timerRef = useRef<number | null>(null);

  // Sync category if navigated from UPSC / Coding / Career shortcut links
  useEffect(() => {
    if (paramCategory && VALID_CATEGORIES.has(paramCategory)) {
      setCategory(paramCategory);
      setStage('setup');
    }
  }, [paramCategory]);

  useEffect(() => {
    if (stage !== 'running') {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }
    timerRef.current = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [stage]);

  // Exact matching pool — NEVER pulls irrelevant questions from other categories!
  const matchingPool = useMemo(() => {
    return QUIZ_BANK.filter((q) => {
      if (category !== 'All Categories' && q.category !== category) return false;
      if (difficulty !== 'All' && q.difficulty !== difficulty) return false;
      return true;
    });
  }, [category, difficulty]);

  // Strict category-only fallback pool (only if a specific difficulty is empty/too small, stays in SAME category!)
  const sameCategoryPool = useMemo(() => {
    return QUIZ_BANK.filter((q) => category === 'All Categories' || q.category === category);
  }, [category]);

  const pickRandomizedSet = (cat: string, diff: string, count: number): { items: QuizQuestion[]; notice: string | null } => {
    const exactPool = QUIZ_BANK.filter((q) => {
      if (cat !== 'All Categories' && q.category !== cat) return false;
      if (diff !== 'All' && q.difficulty !== diff) return false;
      return true;
    });

    // Never mix unrelated categories!
    const pool = exactPool.length > 0 ? exactPool : QUIZ_BANK.filter((q) => cat === 'All Categories' || q.category === cat);
    const notice =
      exactPool.length === 0
        ? `No ${diff} questions found in ${cat}; showing questions from ${cat} across all difficulties instead.`
        : count > pool.length
          ? `Showing all ${pool.length} matching ${cat}${diff !== 'All' ? ` (${diff})` : ''} questions available.`
          : null;

    const poolKey = `${cat}|${diff}`;
    const prevIds = previousIdsByKey[poolKey] ?? [];
    const size = Math.min(count, pool.length);

    // Prioritize unseen questions within the exact pool
    const fresh = shuffle(pool.filter((q) => !prevIds.includes(q.id)));
    const seen = shuffle(pool.filter((q) => prevIds.includes(q.id)));
    const combined = [...fresh, ...seen].slice(0, size);

    // Reshuffle if identical order to previous attempt
    const items =
      combined.length > 1 &&
      prevIds.length === combined.length &&
      combined.every((q, i) => q.id === prevIds[i])
        ? shuffle(combined)
        : combined;

    setPreviousIdsByKey((prev) => ({
      ...prev,
      [poolKey]: items.map((q) => q.id),
    }));

    return { items, notice };
  };

  const startQuiz = () => {
    const { items, notice } = pickRandomizedSet(category, difficulty, questionCount);
    if (items.length === 0) return;
    setSelectionNotice(notice);
    setQuestions(items);
    setCurrentIdx(0);
    setAnswers({});
    setElapsedSec(0);
    setStage('running');
  };

  const submitQuiz = async () => {
    const correct = questions.reduce(
      (acc, q) => acc + (answers[q.id] === q.correct_index ? 1 : 0),
      0
    );
    const pct = Math.round((correct / questions.length) * 100);
    setStage('result');
    await recordQuizAttempt({
      category,
      difficulty,
      total_questions: questions.length,
      correct_count: correct,
      score_percent: pct,
      duration_seconds: elapsedSec,
      question_ids: questions.map((q) => q.id),
    });
  };

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  const chartData = [...workspace.quizAttempts]
    .slice(0, 10)
    .reverse()
    .map((a, idx) => ({
      name: `#${idx + 1}`,
      score: a.score_percent,
      category: a.category,
    }));

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const correctScore = questions.reduce(
    (acc, q) => acc + (answers[q.id] === q.correct_index ? 1 : 0),
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Learn"
        title="Quizzes & Assessments"
        subtitle={`Timed practice across ${QUIZ_BANK.length} curated questions with strict category filtering, non-repeating randomization, explanations, and score history.`}
      />

      {stage === 'setup' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Config card */}
          <div className="glass-card p-6 lg:col-span-6">
            <h2 className="text-lg font-bold text-[var(--text)]">Start a New Randomized Quiz</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Questions are strictly matched to your chosen category — never mixed with unrelated subjects.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="quiz-category-select" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                  Category
                </label>
                <select
                  id="quiz-category-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="sh-select"
                >
                  {QUIZ_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c} ({c === 'All Categories' ? QUIZ_BANK.length : QUIZ_BANK.filter((q) => q.category === c).length})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="quiz-difficulty-select" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Difficulty
                  </label>
                  <select
                    id="quiz-difficulty-select"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="sh-select"
                  >
                    <option value="All">All Difficulties ({sameCategoryPool.length})</option>
                    <option value="Easy">
                      Easy ({sameCategoryPool.filter((q) => q.difficulty === 'Easy').length})
                    </option>
                    <option value="Medium">
                      Medium ({sameCategoryPool.filter((q) => q.difficulty === 'Medium').length})
                    </option>
                    <option value="Hard">
                      Hard ({sameCategoryPool.filter((q) => q.difficulty === 'Hard').length})
                    </option>
                  </select>
                </div>
                <div>
                  <label htmlFor="quiz-count-select" className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                    Questions
                  </label>
                  <select
                    id="quiz-count-select"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="sh-select"
                  >
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                    <option value={6}>6 Questions</option>
                    <option value={8}>8 Questions</option>
                    <option value={10}>10 Questions</option>
                  </select>
                </div>
              </div>

              <div
                className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-subtle)' }}
              >
                <span className="text-[var(--text-secondary)]">
                  Matching pool: <strong className="text-[var(--text)]">{matchingPool.length} questions</strong>
                </span>
                {matchingPool.length > 0 && questionCount > matchingPool.length && (
                  <span className="font-medium" style={{ color: 'var(--warning)' }}>
                    Will use all {matchingPool.length}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={sameCategoryPool.length === 0}
                onClick={startQuiz}
                className="sh-btn-primary w-full py-2.5"
              >
                <Play className="h-4 w-4" />
                Start {category === 'All Categories' ? 'Timed Quiz' : `${category} Quiz`}
              </button>
            </div>
          </div>

          {/* Analytics & History */}
          <div className="glass-card p-6 lg:col-span-6">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold text-[var(--text)]">Your Quiz Analytics</h2>
            </div>

            {chartData.length > 0 ? (
              <div className="mb-4 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 5, right: 12, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--surface-solid)',
                        borderColor: 'var(--border)',
                        borderRadius: '12px',
                        color: 'var(--text)',
                        fontSize: '12px',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="score"
                      name="Score %"
                      stroke="var(--accent)"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: 'var(--accent)' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed p-6 text-center text-xs text-[var(--text-muted)]" style={{ borderColor: 'var(--border)' }}>
                No attempts yet. Complete a quiz to track real scores and accuracy trends.
              </div>
            )}

            {workspace.quizAttempts.length > 0 && (
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {workspace.quizAttempts.slice(0, 6).map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border px-3 py-2 text-xs"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
                  >
                    <div>
                      <div className="font-semibold text-[var(--text)]">
                        {a.category}
                        {a.difficulty && a.difficulty !== 'All' && (
                          <span className="ml-1.5 font-normal text-[var(--text-muted)]">· {a.difficulty}</span>
                        )}
                      </div>
                      <div className="text-[11px] text-[var(--text-muted)]">
                        {a.correct_count}/{a.total_questions} correct · {formatTimer(a.duration_seconds)} · {formatRelativeTime(a.completed_at)}
                      </div>
                    </div>
                    <span
                      className="rounded-full px-2.5 py-0.5 font-bold"
                      style={{
                        backgroundColor: a.score_percent >= 70 ? 'var(--success-soft)' : 'var(--warning-soft)',
                        color: a.score_percent >= 70 ? 'var(--success)' : 'var(--warning)',
                      }}
                    >
                      {a.score_percent}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {stage === 'running' && currentQ && (
        <div className="glass-card mx-auto max-w-3xl p-6 sm:p-8">
          {selectionNotice && (
            <div
              className="mb-4 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }}
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{selectionNotice}</span>
            </div>
          )}

          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
                {currentQ.category}
              </span>
              <span className="rounded-full bg-[var(--surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-muted)]">
                {currentQ.difficulty}
              </span>
            </div>
            <div className="flex items-center gap-1.5 font-mono text-sm font-semibold text-[var(--text)]">
              <Timer className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              {formatTimer(elapsedSec)}
            </div>
          </div>

          <div className="mb-2 flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span>{answeredCount} answered</span>
          </div>
          <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${((currentIdx + 1) / questions.length) * 100}%`,
                backgroundColor: 'var(--accent)',
              }}
            />
          </div>

          <h2 className="text-lg font-semibold leading-snug text-[var(--text)] sm:text-xl">
            {currentQ.question}
          </h2>

          <div className="mt-5 space-y-2.5">
            {currentQ.options.map((opt, idx) => {
              const selected = answers[currentQ.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }))}
                  className="flex w-full items-center gap-3 rounded-2xl border p-4 text-left text-sm transition"
                  style={{
                    borderColor: selected ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface-solid)',
                    color: 'var(--text)',
                  }}
                >
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={
                      selected
                        ? { backgroundColor: 'var(--accent)', color: 'var(--bg-elevated)' }
                        : { backgroundColor: 'var(--surface-subtle)', color: 'var(--text-muted)' }
                    }
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="sh-btn-secondary disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <div className="flex gap-2">
              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="sh-btn-primary"
                >
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button type="button" onClick={() => void submitQuiz()} className="sh-btn-primary">
                  Submit Quiz
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {stage === 'result' && (
        <div className="space-y-5">
          <div className="glass-card mx-auto max-w-3xl p-6 text-center sm:p-8">
            <div
              className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
            >
              <Trophy className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-bold text-[var(--text)]">
              You scored {correctScore} / {questions.length} (
              {Math.round((correctScore / questions.length) * 100)}%)
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {category} · Completed in {formatTimer(elapsedSec)} · Saved to your assessment history.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={startQuiz} className="sh-btn-primary">
                <RotateCcw className="h-4 w-4" /> New Randomized Set
              </button>
              <button type="button" onClick={() => setStage('setup')} className="sh-btn-secondary">
                Change Category
              </button>
            </div>
          </div>

          <div className="mx-auto max-w-3xl space-y-3">
            {questions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correct_index;
              return (
                <div key={q.id} className="glass-card p-5">
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-[var(--text)]">
                        {idx + 1}. {q.question}
                      </div>
                      <div className="mt-2 text-xs text-[var(--text-secondary)]">
                        Your answer:{' '}
                        <strong className={isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}>
                          {userAns !== undefined ? q.options[userAns] : 'Not answered'}
                        </strong>
                        {!isCorrect && (
                          <>
                            {' · '}Correct answer:{' '}
                            <strong className="text-emerald-600 dark:text-emerald-400">
                              {q.options[q.correct_index]}
                            </strong>
                          </>
                        )}
                      </div>
                      <p className="mt-1.5 rounded-xl bg-[var(--surface-subtle)] p-2.5 text-xs text-[var(--text-muted)]">
                        {q.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
