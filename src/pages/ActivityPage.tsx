import { useState } from 'react';
import { Activity, Clock, ClipboardCheck, CheckSquare, Code2, Landmark } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader, EmptyState } from '../components/ui/Common';
import { formatRelativeTime } from '../lib/utils';

const CATEGORIES = ['all', 'planner', 'productivity', 'quiz', 'coding', 'upsc', 'profile'] as const;

export function ActivityPage() {
  const { workspace } = useApp();
  const [filter, setFilter] = useState<string>('all');

  const items = workspace.activities.filter((a) => filter === 'all' || a.category === filter);

  const iconFor = (cat: string) => {
    switch (cat) {
      case 'planner': return CheckSquare;
      case 'productivity': return Clock;
      case 'quiz': return ClipboardCheck;
      case 'coding': return Code2;
      case 'upsc': return Landmark;
      default: return Activity;
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Overview"
        title="My Activity"
        subtitle="A real timeline of your completed tasks, focus sessions, quiz scores, and learning milestones."
      />

      <div className="h-scroll-strip">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition"
            style={{
              borderColor: filter === cat ? 'var(--accent)' : 'var(--border)',
              backgroundColor: filter === cat ? 'var(--accent-soft)' : 'var(--surface-solid)',
              color: filter === cat ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No activity recorded yet"
          description="Complete a task, log a Pomodoro focus session, or finish a practice quiz to populate your personal timeline."
        />
      ) : (
        <div className="glass-card divide-y overflow-hidden" style={{ borderColor: 'var(--border)' }}>
          {items.map((item) => {
            const Icon = iconFor(item.category);
            return (
              <div key={item.id} className="flex items-center gap-4 p-4">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                >
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-[var(--text)]">{item.action}</div>
                  <div className="text-xs capitalize text-[var(--text-muted)]">
                    {item.category} · {formatRelativeTime(item.created_at)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
