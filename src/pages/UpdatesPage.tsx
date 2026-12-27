import { ExternalLink, Newspaper, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/Common';
import { safeUrl } from '../lib/utils';

const OFFICIAL_UPDATES = [
  {
    title: 'Press Information Bureau (PIB)',
    category: 'Policy & Education',
    description: 'Official press releases from the Ministry of Education, cabinet approvals, and national education schemes.',
    url: 'https://pib.gov.in/',
  },
  {
    title: 'UPSC Examination Calendar & Notices',
    category: 'Competitive Exams',
    description: 'Authoritative announcements for Civil Services, NDA, CDS, CAPF, and Engineering Services.',
    url: 'https://upsc.gov.in/',
  },
  {
    title: 'UGC Official Public Notices',
    category: 'Higher Education',
    description: 'University circulars, fellowship deadlines, NET updates, and academic regulations.',
    url: 'https://www.ugc.gov.in/',
  },
  {
    title: 'AICTE Announcements',
    category: 'Engineering & Tech',
    description: 'Official circulars for engineering colleges, scholarships, hackathons, and internship drives.',
    url: 'https://www.aicte-india.org/',
  },
  {
    title: 'National Scholarship Portal Notices',
    category: 'Scholarships',
    description: 'Verified scholarship scheme openings, renewal dates, and OTR instructions.',
    url: 'https://scholarships.gov.in/',
  },
  {
    title: 'NCERT Official Updates',
    category: 'School & Curriculum',
    description: 'Textbook releases, syllabus updates, and curriculum announcements for Classes 1–12.',
    url: 'https://ncert.nic.in/',
  },
];

export function UpdatesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        badge="Community"
        title="Updates & Official Announcements"
        subtitle="Direct links to official Indian education boards and examination authorities — zero invented headlines."
      />

      <div className="glass-card flex items-start gap-3 p-4 text-xs text-[var(--text-secondary)]">
        <Newspaper className="mt-0.5 h-4.5 w-4.5 shrink-0" style={{ color: 'var(--accent)' }} />
        <span>
          Rather than displaying fabricated news summaries, every card below links directly to the issuing government body so dates and eligibility rules remain authoritative.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {OFFICIAL_UPDATES.map((u) => (
          <a
            key={u.title}
            href={safeUrl(u.url)}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card glass-card-hover group flex flex-col justify-between p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold" style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}>
                  <ShieldCheck className="h-3 w-3" /> Official
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">{u.category}</span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{u.title}</h3>
              <p className="mt-1.5 text-sm text-[var(--text-muted)]">{u.description}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--accent-text)' }}>
              <span>Check latest notices</span>
              <ExternalLink className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
