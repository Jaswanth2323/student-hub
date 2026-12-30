import { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  CalendarDays,
  ListTodo,
  Target,
  CalendarClock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader, EmptyState, ConfirmDialog } from '../components/ui/Common';
import { Modal } from '../components/ui/Modal';
import { PriorityBadge } from './DashboardPage';
import { formatDate, isOverdue, isToday, localDateISO } from '../lib/utils';
import type { StudyTask, TaskPriority } from '../types';

export function PlannerPage() {
  const { workspace, addTask, updateTask, deleteTask, recordSession, setExamCountdown, updateProfile } = useApp();
  const { tasks, sessions, profile, examCountdown } = workspace;

  const [viewMode, setViewMode] = useState<'list' | 'weekly'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'due_date' | 'priority'>('newest');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudyTask | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('General');
  const [priority, setPriority] = useState<TaskPriority>('Normal');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  // Exam countdown form
  const [examLabel, setExamLabel] = useState(examCountdown?.label || '');
  const [examDate, setExamDate] = useState(examCountdown?.date || '');

  useEffect(() => {
    if (examCountdown) {
      setExamLabel(examCountdown.label || '');
      setExamDate(examCountdown.date || '');
    }
  }, [examCountdown?.label, examCountdown?.date]);

  // Pomodoro timer state
  const [focusMins, setFocusMins] = useState(workspace.preferences.pomodoro_focus_minutes || 25);
  const [breakMins, setBreakMins] = useState(workspace.preferences.pomodoro_break_minutes || 5);
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(focusMins * 60);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) {
      const nextFocus = workspace.preferences.pomodoro_focus_minutes || 25;
      const nextBreak = workspace.preferences.pomodoro_break_minutes || 5;
      setFocusMins(nextFocus);
      setBreakMins(nextBreak);
      setSecondsLeft((timerMode === 'focus' ? nextFocus : nextBreak) * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workspace.preferences.pomodoro_focus_minutes, workspace.preferences.pomodoro_break_minutes]);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [running]);

  // Handle timer completion cleanly outside state updater (prevents StrictMode double-logging)
  useEffect(() => {
    if (running && secondsLeft === 0) {
      setRunning(false);
      void recordSession(timerMode === 'focus' ? focusMins : breakMins, timerMode);
      const nextMode = timerMode === 'focus' ? 'break' : 'focus';
      setTimerMode(nextMode);
      setSecondsLeft((nextMode === 'focus' ? focusMins : breakMins) * 60);
    }
  }, [running, secondsLeft, timerMode, focusMins, breakMins, recordSession]);

  const resetTimer = (mode: 'focus' | 'break' = timerMode) => {
    setRunning(false);
    setTimerMode(mode);
    setSecondsLeft((mode === 'focus' ? focusMins : breakMins) * 60);
  };

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const openCreateModal = () => {
    setEditingTask(null);
    setTitle('');
    setSubject('General');
    setPriority('Normal');
    setDueDate('');
    setNotes('');
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (task: StudyTask) => {
    setEditingTask(task);
    setTitle(task.title);
    setSubject(task.subject_name);
    setPriority(task.priority);
    setDueDate(task.due_date || '');
    setNotes(task.notes || '');
    setFormError('');
    setModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 2) {
      setFormError('Please enter a task title (at least 2 characters).');
      return;
    }
    if (editingTask) {
      await updateTask(editingTask.id, {
        title: title.trim(),
        subject_name: subject.trim() || 'General',
        priority,
        due_date: dueDate || null,
        notes: notes.trim(),
      });
    } else {
      await addTask({
        title,
        subject_name: subject,
        priority,
        due_date: dueDate || null,
        notes,
      });
    }
    setModalOpen(false);
  };

  const filteredTasks = useMemo(() => {
    const rank = { High: 3, Normal: 2, Low: 1 };
    return tasks
      .filter((t) => {
        if (statusFilter === 'pending' && t.completed) return false;
        if (statusFilter === 'completed' && !t.completed) return false;
        if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'priority') return rank[b.priority] - rank[a.priority];
        if (sortBy === 'due_date') {
          return (a.due_date || '9999-99-99').localeCompare(b.due_date || '9999-99-99');
        }
        return b.created_at.localeCompare(a.created_at);
      });
  }, [tasks, statusFilter, priorityFilter, sortBy]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const pct = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;
  const todayMins = sessions
    .filter((s) => s.mode === 'focus' && isToday(s.completed_at))
    .reduce((acc, s) => acc + s.duration_minutes, 0);

  const weeklyBuckets = useMemo(() => {
    const out: Array<{ date: string; label: string; tasks: StudyTask[] }> = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const iso = localDateISO(d);
      out.push({
        date: iso,
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' }),
        tasks: tasks.filter((t) => t.due_date === iso),
      });
    }
    return out;
  }, [tasks]);

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Productivity"
        title="Study Planner"
        subtitle="Manage tasks with Normal, Low, and High priorities, Pomodoro focus tracking, daily goals, and exam reminders."
        actions={
          <button type="button" onClick={openCreateModal} className="sh-btn-primary">
            <Plus className="h-4 w-4" />
            New Task
          </button>
        }
      />

      {/* Top row: Completion Progress + Pomodoro + Exam Reminder */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Pomodoro Timer */}
        <div className="glass-card p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--text)]">Pomodoro Focus Timer</h2>
            <div className="flex gap-1 rounded-full bg-[var(--surface-subtle)] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => resetTimer('focus')}
                className="rounded-full px-3 py-1 transition"
                style={timerMode === 'focus' ? { backgroundColor: 'var(--accent)', color: 'var(--bg-elevated)' } : { color: 'var(--text-muted)' }}
              >
                Focus
              </button>
              <button
                type="button"
                onClick={() => resetTimer('break')}
                className="rounded-full px-3 py-1 transition"
                style={timerMode === 'break' ? { backgroundColor: 'var(--success)', color: 'var(--bg-elevated)' } : { color: 'var(--text-muted)' }}
              >
                Break
              </button>
            </div>
          </div>

          <div className="my-6 text-center">
            <div className="font-mono text-5xl font-bold tracking-tight text-[var(--text)]">
              {formattedTime}
            </div>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              {running
                ? timerMode === 'focus'
                  ? 'Stay focused — session will log automatically.'
                  : 'Take a mindful break.'
                : `Ready for a ${timerMode === 'focus' ? focusMins : breakMins}-minute ${timerMode} block`}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="sh-btn-primary px-6"
            >
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'Pause' : 'Start'}
            </button>
            <button
              type="button"
              onClick={() => resetTimer(timerMode)}
              className="sh-btn-secondary"
              aria-label="Reset timer"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => void recordSession(focusMins, 'focus', 'Manual Focus Log')}
              className="sh-btn-ghost text-xs"
            >
              + Log {focusMins}m
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
            <label className="text-xs text-[var(--text-muted)]">
              Focus (min)
              <input
                type="number"
                min={5}
                max={90}
                value={focusMins}
                onChange={(e) => {
                  const val = Math.min(90, Math.max(5, Number(e.target.value) || 25));
                  setFocusMins(val);
                  if (!running && timerMode === 'focus') setSecondsLeft(val * 60);
                }}
                className="sh-input mt-1 py-1.5 text-xs"
              />
            </label>
            <label className="text-xs text-[var(--text-muted)]">
              Break (min)
              <input
                type="number"
                min={1}
                max={30}
                value={breakMins}
                onChange={(e) => {
                  const val = Math.min(30, Math.max(1, Number(e.target.value) || 5));
                  setBreakMins(val);
                  if (!running && timerMode === 'break') setSecondsLeft(val * 60);
                }}
                className="sh-input mt-1 py-1.5 text-xs"
              />
            </label>
          </div>
        </div>

        {/* Goals & Exam Reminder */}
        <div className="grid gap-5 lg:col-span-7">
          <div className="glass-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <Target className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold text-[var(--text)]">Daily Goal &amp; Progress</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border p-3.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
                <div className="text-xs text-[var(--text-muted)]">Task Completion</div>
                <div className="mt-1 text-2xl font-bold text-[var(--text)]">{pct}%</div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-subtle)]">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: 'var(--accent)' }} />
                </div>
              </div>
              <div className="rounded-2xl border p-3.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
                <div className="text-xs text-[var(--text-muted)]">Focused Today</div>
                <div className="mt-1 text-2xl font-bold text-[var(--text)]">{todayMins}m</div>
                <div className="mt-1 text-[11px] text-[var(--text-muted)]">Goal: {profile.daily_goal_minutes}m</div>
              </div>
              <div className="rounded-2xl border p-3.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
                <label className="text-xs text-[var(--text-muted)]">Edit Daily Goal (min)</label>
                <input
                  type="number"
                  min={15}
                  max={720}
                  value={profile.daily_goal_minutes}
                  onChange={(e) => {
                    const v = Math.min(720, Math.max(15, Number(e.target.value) || 120));
                    void updateProfile({ daily_goal_minutes: v });
                  }}
                  className="sh-input mt-1.5 py-1.5 text-sm font-semibold"
                />
              </div>
            </div>
          </div>

          <div className="glass-card p-5">
            <div className="mb-3 flex items-center gap-2">
              <CalendarClock className="h-4.5 w-4.5" style={{ color: 'var(--success)' }} />
              <h2 className="text-base font-semibold text-[var(--text)]">Upcoming Exam Reminder</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={examLabel}
                onChange={(e) => setExamLabel(e.target.value)}
                placeholder="e.g. Semester Finals / UPSC Prelims"
                className="sh-input sm:col-span-1"
              />
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="sh-input"
              />
              <button
                type="button"
                onClick={() => {
                  if (examLabel.trim() && examDate) {
                    setExamCountdown({ label: examLabel.trim(), date: examDate });
                  }
                }}
                className="sh-btn-secondary"
              >
                Save Reminder
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | 'pending' | 'completed')}
            className="sh-select sm:w-auto"
            aria-label="Filter by status"
          >
            <option value="all">All ({tasks.length})</option>
            <option value="pending">Pending ({tasks.length - completedCount})</option>
            <option value="completed">Done ({completedCount})</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as 'all' | TaskPriority)}
            className="sh-select sm:w-auto"
            aria-label="Filter by priority"
          >
            <option value="all">All Priorities</option>
            <option value="High">High</option>
            <option value="Normal">Normal</option>
            <option value="Low">Low</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'due_date' | 'priority')}
            className="sh-select col-span-2 sm:col-span-1 sm:w-auto"
            aria-label="Sort tasks"
          >
            <option value="newest">Sort: Newest</option>
            <option value="due_date">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
          </select>
        </div>

        <div className="flex rounded-xl border p-1" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
            style={viewMode === 'list' ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' } : { color: 'var(--text-muted)' }}
          >
            <ListTodo className="h-3.5 w-3.5" /> List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('weekly')}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
            style={viewMode === 'weekly' ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' } : { color: 'var(--text-muted)' }}
          >
            <CalendarDays className="h-3.5 w-3.5" /> Weekly
          </button>
        </div>
      </div>

      {/* Tasks Content */}
      {viewMode === 'list' ? (
        filteredTasks.length === 0 ? (
          <EmptyState
            icon={CheckCircle2}
            title="No study tasks match this view"
            description="Create your first study task with a subject, deadline, and Normal, Low, or High priority."
            action={
              <button type="button" onClick={openCreateModal} className="sh-btn-primary">
                <Plus className="h-4 w-4" /> Create Task
              </button>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="glass-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => void updateTask(task.id, { completed: !task.completed })}
                    className="mt-1 h-4.5 w-4.5 cursor-pointer accent-teal-700 dark:accent-teal-400"
                    aria-label={`Mark ${task.title} complete`}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-sm font-semibold ${
                        task.completed ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text)]'
                      }`}
                    >
                      {task.title}
                    </div>
                    {task.notes && (
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">{task.notes}</p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                      <span className="rounded-md bg-[var(--surface-subtle)] px-2 py-0.5 font-medium">
                        {task.subject_name}
                      </span>
                      {task.due_date && (
                        <span className={isOverdue(task.due_date, task.completed) ? 'font-semibold text-red-500' : ''}>
                          Due {formatDate(task.due_date)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-end gap-2">
                  <PriorityBadge priority={task.priority} />
                  <button
                    type="button"
                    onClick={() => openEditModal(task)}
                    className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
                    aria-label={`Edit ${task.title}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(task)}
                    className="rounded-xl p-2 text-[var(--text-muted)] hover:bg-red-500/10 hover:text-red-500"
                    aria-label={`Delete ${task.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-7">
          {weeklyBuckets.map((bucket) => (
            <div key={bucket.date} className="glass-card flex min-h-[160px] flex-col p-3.5">
              <div className="mb-2.5 border-b pb-2 text-xs font-bold text-[var(--text)]" style={{ borderColor: 'var(--border)' }}>
                {bucket.label}
              </div>
              {bucket.tasks.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)]">No tasks due</p>
              ) : (
                <div className="space-y-2">
                  {bucket.tasks.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => void updateTask(t.id, { completed: !t.completed })}
                      className="cursor-pointer rounded-xl border p-2 text-xs transition hover:border-[var(--accent)]"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
                    >
                      <div className={t.completed ? 'line-through text-[var(--text-muted)]' : 'font-medium text-[var(--text)]'}>
                        {t.title}
                      </div>
                      <div className="mt-1">
                        <PriorityBadge priority={t.priority} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Study Task' : 'Add Study Task'}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          {formError && (
            <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs font-medium text-red-500">
              {formError}
            </p>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Task title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Revise Graph BFS/DFS patterns"
              className="sh-input"
              autoFocus
            />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="DSA / Polity / Maths"
                className="sh-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="sh-select"
              >
                <option value="Normal">Normal</option>
                <option value="Low">Low</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Due date (optional)
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="sh-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
              Notes (optional)
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Topics, chapters, or resource links..."
              className="sh-textarea"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="sh-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="sh-btn-primary">
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete task?"
        message={`Remove "${deleteTarget?.title ?? ''}" permanently from your study planner?`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void deleteTask(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
}
