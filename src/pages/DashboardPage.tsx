import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  CheckCircle2,
  Clock,
  Flame,
  Trophy,
  Plus,
  BookOpen,
  Code2,
  Sparkles,
  Award,
  ArrowUpRight,
  CalendarClock,
  Activity,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEARNING_RESOURCES } from '../data/resources';
import { CODING_TOPICS } from '../data/coding';
import { UPSC_SYLLABUS } from '../data/upsc';
import { formatDate, formatRelativeTime, isOverdue, isToday, safeUrl } from '../lib/utils';

export function DashboardPage() {
  const { workspace, updateTask, markResourceViewed } = useApp();

  const { profile, tasks, sessions, codingProgress, upscChecked, quizAttempts, activities, examCountdown } =
    workspace;

  const stats = useMemo(() => {
    const completedTasks = tasks.filter((t) => t.completed).length;
    const totalTasks = tasks.length;
    const completionPct = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
    const focusMinutesTotal = sessions
      .filter((s) => s.mode === 'focus')
      .reduce((acc, s) => acc + s.duration_minutes, 0);
    const todayMinutes = sessions
      .filter((s) => s.mode === 'focus' && isToday(s.completed_at))
      .reduce((acc, s) => acc + s.duration_minutes, 0);
    const avgQuiz = quizAttempts.length
      ? Math.round(quizAttempts.reduce((acc, a) => acc + a.score_percent, 0) / quizAttempts.length)
      : null;
    const upscTotal = UPSC_SYLLABUS.reduce((acc, p) => acc + p.topics.length, 0);
    const codingPct = Math.round((codingProgress.length / CODING_TOPICS.length) * 100);
    const upscPct = Math.round((upscChecked.length / upscTotal) * 100);

    return {
      completedTasks,
      totalTasks,
      completionPct,
      focusMinutesTotal,
      todayMinutes,
      focusCount: sessions.filter((s) => s.mode === 'focus').length,
      avgQuiz,
      codingPct,
      upscPct,
    };
  }, [tasks, sessions, quizAttempts, codingProgress, upscChecked]);

  // Weekly chart strictly computed from user's real recorded sessions & completed tasks
  const weeklyData = useMemo(() => {
    const days: Array<{ key: string; label: string; minutes: number; tasks: number }> = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
      const minutes = sessions
        .filter((s) => s.mode === 'focus' && s.completed_at.slice(0, 10) === key)
        .reduce((acc, s) => acc + s.duration_minutes, 0);
      const done = tasks.filter(
        (t) => t.completed && t.completed_at && t.completed_at.slice(0, 10) === key
      ).length;
      days.push({ key, label, minutes, tasks: done });
    }
    return days;
  }, [sessions, tasks]);

  const todayTasks = tasks.filter((t) => !t.completed).slice(0, 5);
  const upcomingDeadlines = tasks
    .filter((t) => !t.completed && t.due_date)
    .sort((a, b) => (a.due_date || '').localeCompare(b.due_date || ''))
    .slice(0, 4);

  const recommended = LEARNING_RESOURCES.slice(0, 4);
  const goalPct = Math.min(100, Math.round((stats.todayMinutes / Math.max(1, profile.daily_goal_minutes)) * 100));

  const greetingHour = new Date().getHours();
  const greeting =
    greetingHour < 12 ? 'Good morning' : greetingHour < 17 ? 'Good afternoon' : 'Good evening';

  const daysUntilExam = useMemo(() => {
    if (!examCountdown?.date) return null;
    const diff = Math.ceil(
      (new Date(`${examCountdown.date}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) /
        (1000 * 60 * 60 * 24)
    );
    return diff;
  }, [examCountdown]);

  return (
    <div className="space-y-6">
      {/* Welcome Hero */}
      <section className="glass-card relative overflow-hidden p-6 sm:p-7">
        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-[var(--text-muted)]" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              <span>
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                })}
              </span>
              <span>·</span>
              <span>{profile.education_level}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-3xl">
              {greeting}, {profile.full_name || 'Student'}.
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[var(--text-muted)]">
              {stats.totalTasks === 0
                ? 'Start by adding today’s study tasks or exploring curated resources and practice quizzes.'
                : `You have completed ${stats.completedTasks} of ${stats.totalTasks} tasks (${stats.completionPct}%) and logged ${stats.todayMinutes} focus minutes today.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/planner" className="sh-btn-primary">
              <Plus className="h-4 w-4" />
              Add Study Task
            </Link>
            <Link to="/quizzes" className="sh-btn-secondary">
              Take a Quiz
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Summary Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Tasks Done
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
              <CheckCircle2 className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)]">
            {stats.completedTasks}
            <span className="ml-1 text-base font-medium text-[var(--text-muted)]">
              / {stats.totalTasks}
            </span>
          </div>
          <div className="mt-2 text-xs text-[var(--text-muted)]">
            {stats.totalTasks === 0 ? 'No tasks added yet' : `${stats.completionPct}% completion rate`}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Today’s Focus
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}>
              <Clock className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)]">
            {stats.todayMinutes}
            <span className="ml-1 text-base font-medium text-[var(--text-muted)]">min</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-subtle)]">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${goalPct}%`, backgroundColor: 'var(--success)' }}
            />
          </div>
          <div className="mt-1.5 text-xs text-[var(--text-muted)]">
            {goalPct}% of {profile.daily_goal_minutes} min daily goal
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Quiz Average
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }}>
              <Trophy className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)]">
            {stats.avgQuiz !== null ? `${stats.avgQuiz}%` : '—'}
          </div>
          <div className="mt-2 text-xs text-[var(--text-muted)]">
            {quizAttempts.length === 0
              ? 'Take a quiz to track accuracy'
              : `Across ${quizAttempts.length} attempt${quizAttempts.length > 1 ? 's' : ''}`}
          </div>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Focus Sessions
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
              <Flame className="h-4.5 w-4.5" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-[var(--text)]">
            {stats.focusCount}
          </div>
          <div className="mt-2 text-xs text-[var(--text-muted)]">
            {stats.focusMinutesTotal} total minutes logged
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { to: '/resources', title: 'Learning Library', desc: `${LEARNING_RESOURCES.length} verified portals`, icon: BookOpen },
          { to: '/coding', title: 'Coding & DSA', desc: `${stats.codingPct}% topics done`, icon: Code2 },
          { to: '/assistant', title: 'AI Assistant', desc: 'Notes, Q&A & plans', icon: Sparkles },
          { to: '/opportunities', title: 'Scholarships', desc: 'Indian student schemes', icon: Award },
        ].map(({ to, title, desc, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="glass-card glass-card-hover flex items-start justify-between gap-3 p-4"
          >
            <div className="min-w-0">
              <div
                className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="text-sm font-semibold leading-snug text-[var(--text)]">{title}</div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">{desc}</div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
          </Link>
        ))}
      </section>

      {/* Main Analytics + Today's Tasks */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Weekly Productivity Chart */}
        <div className="glass-card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[var(--text)]">Weekly Productivity</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Recorded Pomodoro focus minutes over the last 7 days
              </p>
            </div>
            <Link to="/planner" className="shrink-0 whitespace-nowrap text-xs font-semibold hover:underline" style={{ color: 'var(--accent-text)' }}>
              Open Timer →
            </Link>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface-solid)',
                    borderColor: 'var(--border)',
                    borderRadius: '12px',
                    color: 'var(--text)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="minutes" name="Focus mins" fill="var(--accent)" radius={[8, 8, 0, 0]} maxBarSize={38} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          {weeklyData.every((d) => d.minutes === 0) && (
            <p className="mt-2 text-center text-xs text-[var(--text-muted)]">
              Complete a focus session in the Study Planner to see your chart populate with real data.
            </p>
          )}
        </div>

        {/* Today's Tasks */}
        <div className="glass-card flex flex-col p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-[var(--text)]">Pending Study Tasks</h2>
              <p className="text-xs text-[var(--text-muted)]">Check off items directly from your hub</p>
            </div>
            <Link to="/planner" className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent-text)' }}>
              Manage →
            </Link>
          </div>
          {todayTasks.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center" style={{ borderColor: 'var(--border)' }}>
              <CheckCircle2 className="mb-2 h-7 w-7 text-[var(--text-muted)]" />
              <p className="text-sm font-medium text-[var(--text)]">All caught up!</p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">Add your next assignment or revision task.</p>
              <Link to="/planner" className="sh-btn-secondary mt-3 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Task
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 rounded-2xl border p-3 transition hover:bg-[var(--surface-subtle)]"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => void updateTask(task.id, { completed: !task.completed })}
                    className="mt-1 h-4 w-4 cursor-pointer accent-indigo-600"
                    aria-label={`Complete ${task.title}`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium text-[var(--text)]">{task.title}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span>{task.subject_name}</span>
                      {task.due_date && (
                        <span className={isOverdue(task.due_date, task.completed) ? 'font-semibold text-red-500' : ''}>
                          {formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Row: Learning Progress, Upcoming Deadlines & Activity */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Learning Progress */}
        <div className="glass-card p-5">
          <h2 className="mb-4 text-base font-semibold text-[var(--text)]">Learning Progress</h2>
          <div className="space-y-4">
            {[
              { label: 'Coding & DSA Topics', value: stats.codingPct, meta: `${codingProgress.length}/${CODING_TOPICS.length} completed`, color: 'var(--accent)' },
              { label: 'UPSC GS Syllabus', value: stats.upscPct, meta: `${upscChecked.length}/${UPSC_SYLLABUS.reduce((a, b) => a + b.topics.length, 0)} topics`, color: 'var(--success)' },
              { label: 'Planner Task Completion', value: stats.completionPct, meta: `${stats.completedTasks}/${stats.totalTasks} tasks`, color: '#8b5cf6' },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text)]">{item.label}</span>
                  <span className="text-[var(--text-muted)]">{item.value}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${item.value}%`, backgroundColor: item.color }}
                  />
                </div>
                <div className="mt-1 text-[11px] text-[var(--text-muted)]">{item.meta}</div>
              </div>
            ))}
          </div>

          {examCountdown && daysUntilExam !== null && (
            <div className="mt-5 flex items-center gap-3 rounded-2xl border p-3" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-subtle)' }}>
              <CalendarClock className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-[var(--text)]">
                  {examCountdown.label}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {daysUntilExam >= 0 ? `${daysUntilExam} days remaining` : 'Target date passed'} ({formatDate(examCountdown.date)})
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Upcoming Deadlines */}
        <div className="glass-card p-5">
          <h2 className="mb-4 text-base font-semibold text-[var(--text)]">Upcoming Deadlines</h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="py-6 text-center text-xs text-[var(--text-muted)]">
              No scheduled deadlines yet. Add due dates to tasks in your Study Planner.
            </p>
          ) : (
            <div className="space-y-2.5">
              {upcomingDeadlines.map((t) => (
                <div key={t.id} className="flex items-center justify-between gap-2 rounded-xl border p-3" style={{ borderColor: 'var(--border)' }}>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-[var(--text)]">{t.title}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{t.subject_name}</div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      isOverdue(t.due_date, t.completed)
                        ? 'bg-red-500/15 text-red-500'
                        : 'bg-[var(--surface-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {formatDate(t.due_date)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">Recent Activity</h2>
            <Link to="/activity" className="text-xs font-semibold hover:underline" style={{ color: 'var(--accent-text)' }}>
              View all
            </Link>
          </div>
          {activities.length === 0 ? (
            <div className="flex flex-col items-center py-6 text-center">
              <Activity className="mb-2 h-6 w-6 text-[var(--text-muted)]" />
              <p className="text-xs text-[var(--text-muted)]">
                Your actions (tasks, quizzes, focus sessions) will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activities.slice(0, 5).map((act) => (
                <div key={act.id} className="flex items-start gap-2.5">
                  <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[var(--text)]">{act.action}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{formatRelativeTime(act.created_at)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recommended Verified Resources */}
      <section className="glass-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">Recommended Verified Resources</h2>
            <p className="text-xs text-[var(--text-muted)]">Trusted free platforms for Indian &amp; global learners</p>
          </div>
          <Link to="/resources" className="shrink-0 whitespace-nowrap text-xs font-semibold hover:underline" style={{ color: 'var(--accent-text)' }}>
            Browse all →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((res) => (
            <a
              key={res.id}
              href={safeUrl(res.url)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => markResourceViewed(res.id)}
              className="group flex flex-col justify-between rounded-2xl border p-4 transition hover:border-[var(--accent)]"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}>
                    {res.category}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--accent)]" />
                </div>
                <div className="mt-2.5 text-sm font-semibold text-[var(--text)]">{res.title}</div>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-muted)]">{res.description}</p>
              </div>
              <div className="mt-3 text-[11px] font-medium text-[var(--text-muted)]">{res.provider}</div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

export function PriorityBadge({ priority }: { priority: 'Low' | 'Normal' | 'High' }) {
  const styles =
    priority === 'High'
      ? 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/20'
      : priority === 'Low'
        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/20'
        : 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/20';
  return (
    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {priority}
    </span>
  );
}
