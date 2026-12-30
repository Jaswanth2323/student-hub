import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2, Calculator, ArrowLeftRight, Calendar, Percent, GraduationCap, Clock } from 'lucide-react';
import { PageHeader } from '../components/ui/Common';
import { localDateISO } from '../lib/utils';

type ToolTab = 'cgpa' | 'gpa' | 'attendance' | 'marks' | 'units' | 'dates' | 'scientific';

const UNIT_FACTORS: Record<string, Array<{ code: string; label: string; factor: number }>> = {
  length: [
    { code: 'm', label: 'Meters', factor: 1 },
    { code: 'km', label: 'Kilometers', factor: 1000 },
    { code: 'cm', label: 'Centimeters', factor: 0.01 },
    { code: 'mm', label: 'Millimeters', factor: 0.001 },
    { code: 'mi', label: 'Miles', factor: 1609.344 },
    { code: 'ft', label: 'Feet', factor: 0.3048 },
  ],
  mass: [
    { code: 'kg', label: 'Kilograms', factor: 1 },
    { code: 'g', label: 'Grams', factor: 0.001 },
    { code: 'lb', label: 'Pounds', factor: 0.45359237 },
  ],
  data: [
    { code: 'B', label: 'Bytes', factor: 1 },
    { code: 'KB', label: 'Kilobytes (1024)', factor: 1024 },
    { code: 'MB', label: 'Megabytes', factor: 1024 ** 2 },
    { code: 'GB', label: 'Gigabytes', factor: 1024 ** 3 },
  ],
  time: [
    { code: 's', label: 'Seconds', factor: 1 },
    { code: 'min', label: 'Minutes', factor: 60 },
    { code: 'hr', label: 'Hours', factor: 3600 },
    { code: 'day', label: 'Days', factor: 86400 },
  ],
};

function safeEvaluate(expr: string): string {
  const cleaned = expr
    .replace(/\s+/g, '')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\^/g, '**');
  if (!cleaned || !/^[0-9+\-*/().a-zA-Z]+$/.test(cleaned)) return 'Invalid input';
  // Allow only whitelisted math functions
  const mapped = cleaned
    .replace(/\bsin\(/g, 'Math.sin(')
    .replace(/\bcos\(/g, 'Math.cos(')
    .replace(/\btan\(/g, 'Math.tan(')
    .replace(/\bsqrt\(/g, 'Math.sqrt(')
    .replace(/\blog\(/g, 'Math.log10(')
    .replace(/\bln\(/g, 'Math.log(')
    .replace(/\babs\(/g, 'Math.abs(');
  const leftoverWords = mapped.replace(/Math\.(sin|cos|tan|sqrt|log10|log|abs)/g, '').match(/[a-zA-Z_]+/g);
  if (leftoverWords) return 'Unsupported symbol';
  try {
    const val = Function(`"use strict"; return (${mapped});`)() as unknown;
    if (typeof val !== 'number' || !Number.isFinite(val)) return 'Math error';
    return Number(val.toFixed(8)).toString();
  } catch {
    return 'Invalid expression';
  }
}

export function ToolsPage() {
  const [tab, setTab] = useState<ToolTab>('cgpa');

  // CGPA
  const [cgpa, setCgpa] = useState('8.4');
  const [multiplier, setMultiplier] = useState('9.5');

  // GPA courses
  const [courses, setCourses] = useState([
    { name: 'Data Structures', credits: '4', gradePoint: '9' },
    { name: 'DBMS', credits: '3', gradePoint: '8' },
    { name: 'Discrete Maths', credits: '4', gradePoint: '9' },
  ]);

  // Attendance
  const [attended, setAttended] = useState('32');
  const [conducted, setConducted] = useState('45');
  const [targetPct, setTargetPct] = useState('75');

  // Marks & Percentage
  const [obtained, setObtained] = useState('438');
  const [totalMarks, setTotalMarks] = useState('500');

  // Unit converter
  const [unitCat, setUnitCat] = useState<string>('length');
  const [unitVal, setUnitVal] = useState('1');
  const [unitFrom, setUnitFrom] = useState('km');
  const [unitTo, setUnitTo] = useState('m');

  // Dates
  const [startDate, setStartDate] = useState(() => localDateISO());
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return localDateISO(d);
  });

  // Scientific calculator
  const [expr, setExpr] = useState('sqrt(144) + 2^3');
  const [sciResult, setSciResult] = useState('20');

  // Computed values
  const cgpaNum = parseFloat(cgpa);
  const multNum = parseFloat(multiplier);
  const cgpaValid = !Number.isNaN(cgpaNum) && !Number.isNaN(multNum) && cgpaNum >= 0 && cgpaNum <= 10 && multNum > 0;
  const cgpaPct = cgpaValid ? Math.min(100, cgpaNum * multNum) : null;

  const gpaTotals = courses.reduce(
    (acc, c) => {
      const cr = parseFloat(c.credits);
      const gp = parseFloat(c.gradePoint);
      if (!Number.isNaN(cr) && !Number.isNaN(gp) && cr > 0 && gp >= 0 && gp <= 10) {
        acc.credits += cr;
        acc.points += cr * gp;
      }
      return acc;
    },
    { credits: 0, points: 0 }
  );
  const gpaVal = gpaTotals.credits > 0 ? gpaTotals.points / gpaTotals.credits : null;

  const attN = parseFloat(attended);
  const condN = parseFloat(conducted);
  const targN = parseFloat(targetPct);
  const attValid = !Number.isNaN(attN) && !Number.isNaN(condN) && !Number.isNaN(targN) && condN > 0 && attN >= 0 && attN <= condN && targN > 0 && targN < 100;
  const currAttPct = attValid ? (attN / condN) * 100 : null;
  const neededClasses =
    attValid && currAttPct! < targN
      ? Math.ceil(((targN / 100) * condN - attN) / (1 - targN / 100))
      : 0;
  const safeSkips =
    attValid && currAttPct! >= targN
      ? Math.floor(attN / (targN / 100) - condN)
      : 0;

  const obtN = parseFloat(obtained);
  const totN = parseFloat(totalMarks);
  const marksValid = !Number.isNaN(obtN) && !Number.isNaN(totN) && totN > 0 && obtN >= 0;
  const marksPct = marksValid ? (obtN / totN) * 100 : null;

  const units = UNIT_FACTORS[unitCat];
  const fromDef = units.find((u) => u.code === unitFrom) || units[0];
  const toDef = units.find((u) => u.code === unitTo) || units[1] || units[0];
  const uv = parseFloat(unitVal);
  const converted = !Number.isNaN(uv) ? (uv * fromDef.factor) / toDef.factor : null;

  const daysDiff = Math.round(
    (new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) /
      (1000 * 60 * 60 * 24)
  );

  const TABS: Array<{ id: ToolTab; label: string; icon: typeof Calculator }> = [
    { id: 'cgpa', label: 'CGPA → %', icon: GraduationCap },
    { id: 'gpa', label: 'Semester GPA', icon: Calculator },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'marks', label: 'Marks & %', icon: Percent },
    { id: 'units', label: 'Unit Converter', icon: ArrowLeftRight },
    { id: 'dates', label: 'Date Diff', icon: Calendar },
    { id: 'scientific', label: 'Scientific', icon: Calculator },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Productivity"
        title="Student Academic Tools"
        subtitle="Fast, accurate academic calculators with input validation. Need the Pomodoro timer or timetable? Jump directly below."
        actions={
          <div className="flex gap-2">
            <Link to="/planner" className="sh-btn-secondary text-xs">Pomodoro Timer</Link>
            <Link to="/timetable" className="sh-btn-secondary text-xs">Timetable</Link>
          </div>
        }
      />

      <div className="h-scroll-strip">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition"
            style={{
              borderColor: tab === id ? 'var(--accent)' : 'var(--border)',
              backgroundColor: tab === id ? 'var(--accent-soft)' : 'var(--surface-solid)',
              color: tab === id ? 'var(--accent-text)' : 'var(--text-secondary)',
            }}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      <div className="glass-card mx-auto max-w-3xl p-6">
        {tab === 'cgpa' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">CGPA to Percentage Calculator</h2>
            <p className="text-xs text-[var(--text-muted)]">
              The multiplier is editable because Indian universities use different official rules (CBSE uses 9.5; some use 10 or subtraction formulas).
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                CGPA (0–10)
                <input type="number" step="0.01" min="0" max="10" value={cgpa} onChange={(e) => setCgpa(e.target.value)} className="sh-input mt-1.5" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Conversion Multiplier
                <input type="number" step="0.1" min="1" max="20" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} className="sh-input mt-1.5" />
              </label>
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              {cgpaValid ? (
                <>
                  <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Estimated Percentage</div>
                  <div className="mt-1 text-4xl font-extrabold" style={{ color: 'var(--accent)' }}>
                    {cgpaPct!.toFixed(2)}%
                  </div>
                </>
              ) : (
                <div className="text-sm font-medium text-red-500">Enter a valid CGPA between 0 and 10 and positive multiplier.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'gpa' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text)]">Semester GPA Calculator (10-Point Scale)</h2>
              <button
                type="button"
                onClick={() => setCourses((c) => [...c, { name: '', credits: '3', gradePoint: '8' }])}
                className="sh-btn-secondary text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add Course
              </button>
            </div>
            <div className="space-y-2.5">
              {courses.map((c, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 rounded-2xl border p-2.5 sm:border-0 sm:p-0" style={{ borderColor: 'var(--border)' }}>
                  <input
                    value={c.name}
                    onChange={(e) => {
                      const next = [...courses];
                      next[i] = { ...c, name: e.target.value };
                      setCourses(next);
                    }}
                    placeholder="Course Name"
                    className="sh-input col-span-12 sm:col-span-5"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={c.credits}
                    onChange={(e) => {
                      const next = [...courses];
                      next[i] = { ...c, credits: e.target.value };
                      setCourses(next);
                    }}
                    placeholder="Credits"
                    className="sh-input col-span-5 sm:col-span-3"
                  />
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={c.gradePoint}
                    onChange={(e) => {
                      const next = [...courses];
                      next[i] = { ...c, gradePoint: e.target.value };
                      setCourses(next);
                    }}
                    placeholder="GP"
                    className="sh-input col-span-5 sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() => setCourses(courses.filter((_, idx) => idx !== i))}
                    className="col-span-2 flex items-center justify-center rounded-xl text-red-500 hover:bg-red-500/10 sm:col-span-1"
                    aria-label="Remove course"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Weighted SGPA</div>
              <div className="mt-1 text-4xl font-extrabold" style={{ color: 'var(--accent)' }}>
                {gpaVal !== null ? gpaVal.toFixed(2) : '—'}
              </div>
              <div className="mt-1 text-xs text-[var(--text-muted)]">Total valid credits: {gpaTotals.credits}</div>
            </div>
          </div>
        )}

        {tab === 'attendance' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">Attendance Planner</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Classes Attended
                <input type="number" min="0" value={attended} onChange={(e) => setAttended(e.target.value)} className="sh-input mt-1.5" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Total Conducted
                <input type="number" min="1" value={conducted} onChange={(e) => setConducted(e.target.value)} className="sh-input mt-1.5" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Required Target (%)
                <input type="number" min="1" max="99" value={targetPct} onChange={(e) => setTargetPct(e.target.value)} className="sh-input mt-1.5" />
              </label>
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              {attValid ? (
                <>
                  <div className="text-4xl font-extrabold" style={{ color: currAttPct! >= targN ? 'var(--success)' : 'var(--danger)' }}>
                    {currAttPct!.toFixed(2)}%
                  </div>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {currAttPct! >= targN
                      ? `You can safely miss up to ${safeSkips} more class${safeSkips === 1 ? '' : 'es'} and stay at or above ${targN}%.`
                      : `Attend the next ${neededClasses} consecutive class${neededClasses === 1 ? '' : 'es'} to reach ${targN}%.`}
                  </p>
                </>
              ) : (
                <div className="text-sm text-red-500">Attended cannot exceed conducted classes; target must be 1–99%.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'marks' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">Marks Percentage Calculator</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Marks Obtained
                <input type="number" min="0" value={obtained} onChange={(e) => setObtained(e.target.value)} className="sh-input mt-1.5" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Total Maximum Marks
                <input type="number" min="1" value={totalMarks} onChange={(e) => setTotalMarks(e.target.value)} className="sh-input mt-1.5" />
              </label>
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              {marksValid ? (
                <div className="text-4xl font-extrabold" style={{ color: 'var(--accent)' }}>
                  {marksPct!.toFixed(2)}%
                </div>
              ) : (
                <div className="text-sm text-red-500">Enter valid non-negative marks and a positive maximum.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'units' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">Unit Converter</h2>
            <select
              value={unitCat}
              onChange={(e) => {
                const cat = e.target.value;
                setUnitCat(cat);
                setUnitFrom(UNIT_FACTORS[cat][0].code);
                setUnitTo(UNIT_FACTORS[cat][1].code);
              }}
              className="sh-select"
            >
              <option value="length">Length</option>
              <option value="mass">Mass / Weight</option>
              <option value="data">Digital Storage</option>
              <option value="time">Time</option>
            </select>
            <div className="grid gap-3 sm:grid-cols-3">
              <input type="number" value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="sh-input" />
              <select value={unitFrom} onChange={(e) => setUnitFrom(e.target.value)} className="sh-select">
                {units.map((u) => <option key={u.code} value={u.code}>{u.label}</option>)}
              </select>
              <select value={unitTo} onChange={(e) => setUnitTo(e.target.value)} className="sh-select">
                {units.map((u) => <option key={u.code} value={u.code}>{u.label}</option>)}
              </select>
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              <div className="text-3xl font-extrabold" style={{ color: 'var(--accent)' }}>
                {converted !== null ? `${Number(converted.toPrecision(8))} ${toDef.code}` : 'Invalid number'}
              </div>
            </div>
          </div>
        )}

        {tab === 'dates' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">Date &amp; Deadline Calculator</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Start Date
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="sh-input mt-1.5" />
              </label>
              <label className="text-xs font-semibold text-[var(--text-secondary)]">
                Target / Deadline Date
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="sh-input mt-1.5" />
              </label>
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              <div className="text-4xl font-extrabold" style={{ color: 'var(--accent)' }}>
                {Number.isNaN(daysDiff) ? '—' : `${daysDiff} day${Math.abs(daysDiff) === 1 ? '' : 's'}`}
              </div>
              {!Number.isNaN(daysDiff) && (
                <div className="mt-1 text-xs text-[var(--text-muted)]">
                  Approx. {(Math.abs(daysDiff) / 7).toFixed(1)} weeks
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'scientific' && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-[var(--text)]">Scientific Calculator</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Supports +, -, *, /, ^, parentheses, sin(), cos(), tan(), sqrt(), log(), ln(), abs(), and π (radians).
            </p>
            <input
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setSciResult(safeEvaluate(expr));
              }}
              className="sh-input font-mono text-base"
              placeholder="e.g. sqrt(25) * 4 + log(100)"
            />
            <div className="flex flex-wrap gap-2">
              {['sqrt(', 'sin(', 'cos(', 'log(', '^2', 'π', '(', ')'].map((tok) => (
                <button
                  key={tok}
                  type="button"
                  onClick={() => setExpr((prev) => prev + tok)}
                  className="sh-btn-secondary py-1.5 text-xs font-mono"
                >
                  {tok}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSciResult(safeEvaluate(expr))}
                className="sh-btn-primary ml-auto text-xs"
              >
                Calculate =
              </button>
            </div>
            <div className="rounded-2xl border p-5 text-center" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
              <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Result</div>
              <div className="mt-1 font-mono text-3xl font-extrabold" style={{ color: 'var(--accent)' }}>
                {sciResult}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
