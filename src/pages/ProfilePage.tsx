import { useState, useRef, useEffect } from 'react';
import { Camera, Save, Mail, GraduationCap, Building2, Target, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/Common';
import { getInitials } from '../lib/utils';
import type { EducationLevel } from '../types';

const EDUCATION_LEVELS: EducationLevel[] = [
  'School',
  'Intermediate',
  'Undergraduate',
  'Postgraduate',
  'Engineering',
  'Competitive Exams',
  'UPSC Aspirant',
  'Fresher / Job Seeker',
];

const INTEREST_OPTIONS = [
  'Programming & DSA',
  'Web Development',
  'UPSC & Govt Exams',
  'Placements & Jobs',
  'Mathematics & Science',
  'Data & AI',
  'Scholarships',
  'Communication Skills',
];

export function ProfilePage() {
  const { workspace, updateProfile, uploadAvatar, isAuthenticated, syncStatus } = useApp();
  const { showToast } = useToast();
  const p = workspace.profile;
  const fileRef = useRef<HTMLInputElement>(null);

  const [fullName, setFullName] = useState(p.full_name);
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(p.education_level);
  const [institution, setInstitution] = useState(p.institution);
  const [targetExam, setTargetExam] = useState(p.target_exam);
  const [bio, setBio] = useState(p.bio);
  const [interests, setInterests] = useState<string[]>(p.interests);
  const [dailyGoal, setDailyGoal] = useState(p.daily_goal_minutes);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(p.full_name);
    setEducationLevel(p.education_level);
    setInstitution(p.institution);
    setTargetExam(p.target_exam);
    setBio(p.bio);
    setInterests(p.interests);
    setDailyGoal(p.daily_goal_minutes);
  }, [p]);

  const toggleInterest = (tag: string) => {
    setInterests((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Please enter a valid full name.', 'error');
      return;
    }
    setSaving(true);
    await updateProfile({
      full_name: fullName.trim(),
      education_level: educationLevel,
      institution: institution.trim(),
      target_exam: targetExam.trim(),
      bio: bio.trim(),
      interests,
      daily_goal_minutes: Math.min(720, Math.max(15, Number(dailyGoal) || 120)),
    });
    setSaving(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await uploadAvatar(file);
    if (res.error) showToast(res.error, 'error');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Account"
        title="Your Profile"
        subtitle="Manage your student identity, education details, learning interests, and daily study goals."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Identity Summary Card */}
        <div className="glass-card flex flex-col items-center p-6 text-center lg:col-span-4">
          <div className="relative">
            {p.avatar_url ? (
              <img
                src={p.avatar_url}
                alt={p.full_name || 'Profile photo'}
                className="h-24 w-24 rounded-full object-cover ring-4 ring-[var(--accent-soft)]"
              />
            ) : (
              <div
                className="flex h-24 w-24 items-center justify-center rounded-full text-2xl font-bold text-white ring-4 ring-[var(--accent-soft)]"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                {getInitials(p.full_name || 'Student')}
              </div>
            )}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border bg-[var(--surface-solid)] text-[var(--text)] shadow-sm transition hover:border-[var(--accent)]"
              style={{ borderColor: 'var(--border)' }}
              aria-label="Upload profile photo"
            >
              <Camera className="h-4 w-4" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => void handleAvatarChange(e)}
              className="hidden"
            />
          </div>

          <h2 className="mt-4 text-lg font-bold text-[var(--text)]">{p.full_name || 'Student'}</h2>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
            <Mail className="h-3.5 w-3.5" />
            <span>{p.email || 'Local review preview'}</span>
          </div>

          <span
            className="mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            {p.education_level}
          </span>

          <div className="mt-6 w-full space-y-2 border-t pt-4 text-left text-xs text-[var(--text-secondary)]" style={{ borderColor: 'var(--border)' }}>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Tasks Completed</span>
              <strong>{workspace.tasks.filter((t) => t.completed).length}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Quiz Attempts</span>
              <strong>{workspace.quizAttempts.length}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Focus Sessions</span>
              <strong>{workspace.sessions.filter((s) => s.mode === 'focus').length}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Sync Status</span>
              <strong className="capitalize">
                {isAuthenticated ? syncStatus : 'Local Preview'}
              </strong>
            </div>
          </div>
        </div>

        {/* Editable Form */}
        <form onSubmit={handleSave} className="glass-card space-y-4 p-6 lg:col-span-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="sh-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Email Address (read-only)
              </label>
              <input
                type="email"
                value={p.email}
                disabled
                className="sh-input cursor-not-allowed opacity-70"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Education Level
              </label>
              <select
                value={educationLevel}
                onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                className="sh-select"
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <Building2 className="h-3.5 w-3.5" /> Institution / University
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="e.g. NIT Warangal / Delhi University"
                className="sh-input"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                <Target className="h-3.5 w-3.5" /> Target Exam / Goal
              </label>
              <input
                type="text"
                value={targetExam}
                onChange={(e) => setTargetExam(e.target.value)}
                placeholder="e.g. GATE 2027, UPSC CSE, SDE Placements"
                className="sh-input"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                Daily Focus Goal (minutes)
              </label>
              <input
                type="number"
                min={15}
                max={720}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="sh-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
              Short Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell peers what you're studying or preparing for..."
              className="sh-textarea"
            />
          </div>

          <div>
            <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <Sparkles className="h-3.5 w-3.5" /> Learning Interests
            </label>
            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((tag) => {
                const selected = interests.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleInterest(tag)}
                    className="rounded-full border px-3 py-1.5 text-xs font-semibold transition"
                    style={{
                      borderColor: selected ? 'var(--accent)' : 'var(--border)',
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface-solid)',
                      color: selected ? 'var(--accent-text)' : 'var(--text-secondary)',
                    }}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="sh-btn-primary">
              <Save className="h-4 w-4" />
              {saving ? 'Saving…' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
