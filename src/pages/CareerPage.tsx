import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, FileText, Briefcase, CheckCircle2, Building2, MessageSquare } from 'lucide-react';
import { CAREER_PORTALS, INTERVIEW_QUESTIONS } from '../data/opportunities';
import { PageHeader } from '../components/ui/Common';
import { safeUrl } from '../lib/utils';

const ATS_TIPS = [
  'Stick to a clean single-column layout without text boxes, graphics, or skill-rating bars.',
  'Use standard section headings: Summary, Education, Experience, Projects, Technical Skills.',
  'Lead bullet points with action verbs and measurable impact (e.g. reduced latency by 32%).',
  'Mirror relevant keywords naturally from the target job description.',
  'Export as a text-selectable PDF named FirstName_LastName_Role.pdf.',
  'Keep fresher resumes concise (1 page) and verify all GitHub / LinkedIn links work.',
];

export function CareerPage() {
  const [audience, setAudience] = useState<'All' | 'Freshers' | 'Experienced'>('All');
  const [prepTab, setPrepTab] = useState<'hr' | 'technical' | 'companies'>('hr');

  const portals = CAREER_PORTALS.filter(
    (p) => audience === 'All' || p.audience === audience || p.audience === 'Both'
  );

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Career"
        title="Career & Placement Hub"
        subtitle="Verified job and internship portals, separate tracks for freshers & experienced candidates, ATS resume guidance, and interview preparation."
        actions={
          <Link to="/resume" className="sh-btn-primary">
            <FileText className="h-4 w-4" />
            Open Resume Builder
          </Link>
        }
      />

      {/* Audience toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-fit rounded-xl border p-1" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}>
          {(['All', 'Freshers', 'Experienced'] as const).map((aud) => (
            <button
              key={aud}
              type="button"
              onClick={() => setAudience(aud)}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition"
              style={
                audience === aud
                  ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }
                  : { color: 'var(--text-muted)' }
              }
            >
              {aud}
            </button>
          ))}
        </div>
        <span className="text-xs text-[var(--text-muted)]">
          Showing verified external portals — Student Hub never fabricates job vacancies.
        </span>
      </div>

      {/* Verified Portals */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {portals.map((p) => (
          <a
            key={p.id}
            href={safeUrl(p.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card glass-card-hover group flex flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                >
                  {p.tag}
                </span>
                <span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                  {p.audience}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{p.title}</h3>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{p.description}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--accent-text)' }}>
              <span>Open verified portal</span>
              <ExternalLink className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </a>
        ))}
      </div>

      {/* Interview Prep + ATS Checklist */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="glass-card p-5 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
              <h2 className="text-base font-semibold text-[var(--text)]">Interview Preparation</h2>
            </div>
            <div className="flex gap-1 rounded-xl bg-[var(--surface-subtle)] p-1 text-xs font-semibold">
              {[
                { id: 'hr', label: 'HR' },
                { id: 'technical', label: 'Technical' },
                { id: 'companies', label: 'Company Tracks' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPrepTab(t.id as 'hr' | 'technical' | 'companies')}
                  className="rounded-lg px-2.5 py-1 transition"
                  style={
                    prepTab === t.id
                      ? { backgroundColor: 'var(--accent)', color: 'var(--bg-elevated)' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {prepTab !== 'companies'
              ? INTERVIEW_QUESTIONS[prepTab].map((item) => (
                  <div
                    key={item.q}
                    className="rounded-2xl border p-4"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
                  >
                    <div className="text-sm font-semibold text-[var(--text)]">{item.q}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">{item.tip}</p>
                  </div>
                ))
              : INTERVIEW_QUESTIONS.companies.map((c) => (
                  <div
                    key={c.name}
                    className="flex items-start gap-3 rounded-2xl border p-4"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
                  >
                    <Building2 className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
                    <div>
                      <div className="text-sm font-semibold text-[var(--text)]">{c.name}</div>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{c.focus}</p>
                    </div>
                  </div>
                ))}
          </div>
        </div>

        <div className="glass-card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Briefcase className="h-4.5 w-4.5" style={{ color: 'var(--success)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">ATS-Friendly Resume Checklist</h2>
          </div>
          <ul className="space-y-3 text-xs text-[var(--text-secondary)]">
            {ATS_TIPS.map((tip) => (
              <li key={tip} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span className="leading-relaxed">{tip}</span>
              </li>
            ))}
          </ul>
          <Link to="/resume" className="sh-btn-secondary mt-5 w-full text-xs">
            Build Your ATS Resume Now →
          </Link>
        </div>
      </div>
    </div>
  );
}
