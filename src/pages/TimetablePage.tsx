import { useState } from 'react';
import { Plus, Trash2, CalendarDays } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/Common';
import type { TimetableEntry } from '../types';

const DAYS: TimetableEntry['day_of_week'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COLORS = ['#0f766e', '#15803d', '#d97706', '#be123c', '#52525b', '#b45309'];

export function TimetablePage() {
  const { workspace, addTimetableEntry, deleteTimetableEntry } = useApp();
  const [day, setDay] = useState<TimetableEntry['day_of_week']>('Mon');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [subject, setSubject] = useState('');
  const [room, setRoom] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [error, setError] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      setError('Enter a subject or study block name.');
      return;
    }
    if (start >= end) {
      setError('End time must be after start time.');
      return;
    }
    setError('');
    addTimetableEntry({
      day_of_week: day,
      start_time: start,
      end_time: end,
      subject: subject.trim(),
      room: room.trim(),
      color,
    });
    setSubject('');
    setRoom('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Productivity"
        title="Weekly Timetable"
        subtitle="Organize your lectures, lab slots, coaching classes, and self-study blocks across the week."
      />

      {/* Add slot form */}
      <form onSubmit={handleAdd} className="glass-card p-5">
        <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
          <CalendarDays className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          Add Schedule Slot
        </div>
        {error && <p className="mb-3 text-xs font-medium text-red-500">{error}</p>}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <select
            value={day}
            onChange={(e) => setDay(e.target.value as TimetableEntry['day_of_week'])}
            className="sh-select"
          >
            {DAYS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className="sh-input" />
          <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="sh-input" />
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject / Block"
            className="sh-input"
          />
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="Room / Online"
            className="sh-input"
          />
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {COLORS.slice(0, 4).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-6 w-6 rounded-full border-2 ${color === c ? 'border-[var(--text)] scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
            <button type="submit" className="sh-btn-primary ml-auto shrink-0">
              <Plus className="h-4 w-4" /> Add
            </button>
          </div>
        </div>
      </form>

      {/* Weekly columns */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-7">
        {DAYS.map((d) => {
          const entries = workspace.timetable
            .filter((e) => e.day_of_week === d)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
          return (
            <div key={d} className="glass-card flex min-h-[180px] flex-col p-3.5">
              <div className="mb-3 flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--text)]">{d}</span>
                <span className="text-[11px] text-[var(--text-muted)]">{entries.length}</span>
              </div>
              {entries.length === 0 ? (
                <p className="text-[11px] text-[var(--text-muted)]">Free day</p>
              ) : (
                <div className="space-y-2">
                  {entries.map((entry) => (
                    <div
                      key={entry.id}
                      className="group relative rounded-xl border p-2.5 text-xs"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--surface-solid)',
                        borderLeftWidth: '4px',
                        borderLeftColor: entry.color,
                      }}
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="font-semibold text-[var(--text)]">{entry.subject}</div>
                        <button
                          type="button"
                          onClick={() => deleteTimetableEntry(entry.id)}
                          className="text-[var(--text-muted)] opacity-70 hover:text-red-500 hover:opacity-100"
                          aria-label={`Remove ${entry.subject}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                        {entry.start_time} – {entry.end_time}
                      </div>
                      {entry.room && (
                        <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">{entry.room}</div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
