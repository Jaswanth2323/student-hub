import { useState } from 'react';
import { Printer, Plus, Trash2, Edit3, Eye } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/ui/Common';
import type { ResumeData } from '../types';

export function ResumeBuilderPage() {
  const { workspace, updateResume } = useApp();
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const r = workspace.resume;

  const set = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => {
    updateResume({ ...r, [key]: value });
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="no-print">
        <PageHeader
          badge="Career"
          title="ATS Resume Builder"
          subtitle="Build, preview, and print/save a crisp PDF resume using three clean ATS-friendly templates."
          actions={
            <button type="button" onClick={() => window.print()} className="sh-btn-primary">
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </button>
          }
        />

        {/* Mobile / Tablet Edit vs Preview switcher */}
        <div
          className="mt-4 flex rounded-xl border p-1 xl:hidden"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--seg-track)' }}
        >
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition"
            style={
              mobileTab === 'edit'
                ? { backgroundColor: 'var(--seg-thumb)', color: 'var(--text)', boxShadow: 'var(--seg-thumb-shadow)' }
                : { color: 'var(--text-muted)' }
            }
          >
            <Edit3 className="h-3.5 w-3.5" /> Edit Details
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition"
            style={
              mobileTab === 'preview'
                ? { backgroundColor: 'var(--seg-thumb)', color: 'var(--text)', boxShadow: 'var(--seg-thumb-shadow)' }
                : { color: 'var(--text-muted)' }
            }
          >
            <Eye className="h-3.5 w-3.5" /> Preview PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Editor panel */}
        <div className={`no-print space-y-4 xl:col-span-6 ${mobileTab === 'preview' ? 'hidden xl:block' : 'block'}`}>
          <div className="glass-card p-5">
            <h2 className="mb-3 text-sm font-bold text-[var(--text)]">Template Style</h2>
            <div className="grid grid-cols-3 gap-2">
              {(['minimal', 'modern', 'academic'] as const).map((tpl) => (
                <button
                  key={tpl}
                  type="button"
                  onClick={() => set('template', tpl)}
                  className="rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition"
                  style={{
                    borderColor: r.template === tpl ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: r.template === tpl ? 'var(--accent-soft)' : 'var(--surface-solid)',
                    color: r.template === tpl ? 'var(--accent-text)' : 'var(--text-secondary)',
                  }}
                >
                  {tpl}
                </button>
              ))}
            </div>
          </div>

          <div className="glass-card space-y-3 p-5">
            <h2 className="text-sm font-bold text-[var(--text)]">Personal Details</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={r.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="Full Name" className="sh-input" />
              <input value={r.email} onChange={(e) => set('email', e.target.value)} placeholder="Email" className="sh-input" />
              <input value={r.phone} onChange={(e) => set('phone', e.target.value)} placeholder="Phone" className="sh-input" />
              <input value={r.location} onChange={(e) => set('location', e.target.value)} placeholder="City, State" className="sh-input" />
              <input value={r.linkedin} onChange={(e) => set('linkedin', e.target.value)} placeholder="LinkedIn URL" className="sh-input" />
              <input value={r.github} onChange={(e) => set('github', e.target.value)} placeholder="GitHub / Portfolio URL" className="sh-input" />
            </div>
            <textarea rows={3} value={r.summary} onChange={(e) => set('summary', e.target.value)} placeholder="2–3 line professional summary highlighting strengths and goal..." className="sh-textarea" />
          </div>

          <div className="glass-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text)]">Education</h2>
              <button
                type="button"
                onClick={() => set('education', [...r.education, { degree: '', institution: '', year: '', score: '' }])}
                className="sh-btn-ghost py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {r.education.map((edu, i) => (
              <div key={i} className="grid gap-2 rounded-xl border p-3 sm:grid-cols-2" style={{ borderColor: 'var(--border)' }}>
                <input
                  value={edu.degree}
                  onChange={(e) => {
                    const next = [...r.education];
                    next[i] = { ...edu, degree: e.target.value };
                    set('education', next);
                  }}
                  placeholder="B.Tech CSE / B.Sc / Class XII"
                  className="sh-input"
                />
                <input
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...r.education];
                    next[i] = { ...edu, institution: e.target.value };
                    set('education', next);
                  }}
                  placeholder="University / School"
                  className="sh-input"
                />
                <input
                  value={edu.year}
                  onChange={(e) => {
                    const next = [...r.education];
                    next[i] = { ...edu, year: e.target.value };
                    set('education', next);
                  }}
                  placeholder="2022 – 2026"
                  className="sh-input"
                />
                <div className="flex gap-2">
                  <input
                    value={edu.score}
                    onChange={(e) => {
                      const next = [...r.education];
                      next[i] = { ...edu, score: e.target.value };
                      set('education', next);
                    }}
                    placeholder="CGPA / %"
                    className="sh-input flex-1"
                  />
                  {r.education.length > 1 && (
                    <button
                      type="button"
                      onClick={() => set('education', r.education.filter((_, idx) => idx !== i))}
                      className="rounded-xl p-2 text-red-500 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="glass-card space-y-3 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[var(--text)]">Projects</h2>
              <button
                type="button"
                onClick={() => set('projects', [...r.projects, { name: '', tech: '', link: '', description: '' }])}
                className="sh-btn-ghost py-1 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {r.projects.map((p, i) => (
              <div key={i} className="space-y-2 rounded-xl border p-3" style={{ borderColor: 'var(--border)' }}>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    value={p.name}
                    onChange={(e) => {
                      const next = [...r.projects];
                      next[i] = { ...p, name: e.target.value };
                      set('projects', next);
                    }}
                    placeholder="Project Name"
                    className="sh-input"
                  />
                  <input
                    value={p.tech}
                    onChange={(e) => {
                      const next = [...r.projects];
                      next[i] = { ...p, tech: e.target.value };
                      set('projects', next);
                    }}
                    placeholder="Tech Stack (e.g. React, Supabase)"
                    className="sh-input"
                  />
                </div>
                <textarea
                  rows={2}
                  value={p.description}
                  onChange={(e) => {
                    const next = [...r.projects];
                    next[i] = { ...p, description: e.target.value };
                    set('projects', next);
                  }}
                  placeholder="Key problem solved and measurable outcome..."
                  className="sh-textarea"
                />
                {r.projects.length > 1 && (
                  <button
                    type="button"
                    onClick={() => set('projects', r.projects.filter((_, idx) => idx !== i))}
                    className="text-xs text-red-500 hover:underline"
                  >
                    Remove project
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="glass-card space-y-3 p-5">
            <h2 className="text-sm font-bold text-[var(--text)]">Skills &amp; Certifications</h2>
            <input value={r.skills} onChange={(e) => set('skills', e.target.value)} placeholder="Skills (comma-separated): Python, React, TypeScript, SQL..." className="sh-input" />
            <input value={r.certifications} onChange={(e) => set('certifications', e.target.value)} placeholder="Certifications / Achievements (comma-separated)" className="sh-input" />
          </div>
        </div>

        {/* Live Print-Ready Sheet Preview */}
        <div className={`xl:col-span-6 ${mobileTab === 'edit' ? 'hidden xl:block print:block' : 'block'}`}>
          <div className="resume-print-sheet sticky top-20 overflow-x-auto rounded-2xl border bg-white p-5 text-slate-900 shadow-md sm:p-8">
            <div
              className={`border-b pb-4 ${
                r.template === 'academic' ? 'text-center border-slate-800' : r.template === 'modern' ? 'border-indigo-600 border-b-2' : 'border-slate-300'
              }`}
            >
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {r.fullName || 'Your Full Name'}
              </h1>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-600" style={{ justifyContent: r.template === 'academic' ? 'center' : 'flex-start' }}>
                {r.email && <span>{r.email}</span>}
                {r.phone && <span>· {r.phone}</span>}
                {r.location && <span>· {r.location}</span>}
                {r.linkedin && <span>· {r.linkedin}</span>}
                {r.github && <span>· {r.github}</span>}
              </div>
            </div>

            {r.summary && (
              <section className="mt-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider ${r.template === 'modern' ? 'text-indigo-700' : 'text-slate-800'}`}>
                  Summary
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{r.summary}</p>
              </section>
            )}

            <section className="mt-4">
              <h2 className={`text-xs font-bold uppercase tracking-wider ${r.template === 'modern' ? 'text-indigo-700' : 'text-slate-800'}`}>
                Education
              </h2>
              <div className="mt-1.5 space-y-2">
                {r.education.map((edu, i) => (
                  <div key={i} className="flex items-start justify-between text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">{edu.degree || 'Degree / Program'}</div>
                      <div className="text-slate-600">{edu.institution || 'Institution Name'}</div>
                    </div>
                    <div className="text-right text-slate-600">
                      <div>{edu.year}</div>
                      {edu.score && <div className="font-medium text-slate-800">{edu.score}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {r.projects.some((p) => p.name || p.description) && (
              <section className="mt-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider ${r.template === 'modern' ? 'text-indigo-700' : 'text-slate-800'}`}>
                  Projects
                </h2>
                <div className="mt-1.5 space-y-2.5 text-xs">
                  {r.projects.map((p, i) =>
                    p.name || p.description ? (
                      <div key={i}>
                        <div className="font-semibold text-slate-900">
                          {p.name || 'Project'}
                          {p.tech && <span className="font-normal text-slate-500"> · {p.tech}</span>}
                        </div>
                        <p className="mt-0.5 leading-relaxed text-slate-700">{p.description}</p>
                      </div>
                    ) : null
                  )}
                </div>
              </section>
            )}

            {r.skills && (
              <section className="mt-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider ${r.template === 'modern' ? 'text-indigo-700' : 'text-slate-800'}`}>
                  Technical Skills
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{r.skills}</p>
              </section>
            )}

            {r.certifications && (
              <section className="mt-4">
                <h2 className={`text-xs font-bold uppercase tracking-wider ${r.template === 'modern' ? 'text-indigo-700' : 'text-slate-800'}`}>
                  Certifications &amp; Achievements
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{r.certifications}</p>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
