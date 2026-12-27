import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  GraduationCap,
  Mail,
  Lock,
  User,
  Building2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  BookOpen,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { ThemeSegmentedControl } from '../components/ThemeSegmentedControl';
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
  'UPSC & Govt Exams',
  'Placements & Jobs',
  'Mathematics & Science',
  'Scholarships',
  'Communication Skills',
];

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

const signupSchema = loginSchema.extend({
  fullName: z.string().min(2, 'Please enter your full name.'),
  educationLevel: z.enum([
    'School',
    'Intermediate',
    'Undergraduate',
    'Postgraduate',
    'Engineering',
    'Competitive Exams',
    'UPSC Aspirant',
    'Fresher / Job Seeker',
  ]),
  institution: z.string().optional(),
});

const resetSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
});

type AuthMode = 'login' | 'signup' | 'forgot';

export function AuthPage() {
  const { signIn, signUp, sendPasswordReset, enterPreviewMode } = useApp();
  const [mode, setMode] = useState<AuthMode>('login');
  const [interests, setInterests] = useState<string[]>(['Programming & DSA', 'Placements & Jobs']);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loginForm = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      educationLevel: 'Undergraduate',
      institution: '',
    },
  });

  const resetForm = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: '' },
  });

  const toggleInterest = (tag: string) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleLogin = async (values: z.infer<typeof loginSchema>) => {
    setSubmitting(true);
    setFeedback(null);
    const res = await signIn(values.email, values.password);
    setSubmitting(false);
    if (res.error) setFeedback({ type: 'error', text: res.error });
  };

  const handleSignup = async (values: z.infer<typeof signupSchema>) => {
    setSubmitting(true);
    setFeedback(null);
    const res = await signUp({
      fullName: values.fullName,
      email: values.email,
      password: values.password,
      educationLevel: values.educationLevel,
      institution: values.institution,
      interests,
    });
    setSubmitting(false);
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else if (res.needsVerification) {
      setVerificationEmail(values.email);
    } else {
      setFeedback({ type: 'success', text: 'Account created! Entering Student Hub…' });
    }
  };

  const handleReset = async (values: z.infer<typeof resetSchema>) => {
    setSubmitting(true);
    setFeedback(null);
    const res = await sendPasswordReset(values.email);
    setSubmitting(false);
    if (res.error) {
      setFeedback({ type: 'error', text: res.error });
    } else {
      setFeedback({
        type: 'success',
        text: 'Password reset link sent. Please check your inbox and spam folder.',
      });
    }
  };

  return (
    <div
      className="relative flex min-h-screen flex-col justify-between px-4 py-6 sm:px-8"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      {/* Top minimal bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm sm:h-10 sm:w-10"
            style={{ backgroundColor: 'var(--accent)' }}
          >
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-base font-bold tracking-tight text-[var(--text)] sm:text-lg">
            Student Hub
          </span>
        </div>
        <div className="w-[210px] sm:w-auto">
          <ThemeSegmentedControl fullWidth />
        </div>
      </div>

      {/* Main split panel */}
      <div className="mx-auto my-6 grid w-full max-w-6xl items-center gap-6 sm:my-8 lg:grid-cols-12 lg:gap-10">
        {/* Left value proposition */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center lg:col-span-6 lg:text-left"
        >
          <span
            className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold sm:mb-4 sm:text-xs"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Built for students across India
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-4xl lg:text-5xl lg:leading-[1.1]">
            Your entire student life, cleanly organized.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--text-muted)] sm:mt-4 sm:text-base lg:mx-0">
            Study planning, Coding &amp; DSA tracks, randomized quizzes, UPSC preparation,
            resume building, scholarships, and academic calculators — in one calm workspace.
          </p>

          <div className="mt-6 hidden gap-3 sm:mt-8 sm:grid sm:grid-cols-3">
            {[
              { icon: BookOpen, title: 'Curated & Free', desc: 'Verified Indian & global portals' },
              { icon: ShieldCheck, title: 'Private by Design', desc: 'Supabase Auth + PostgreSQL RLS' },
              { icon: CheckCircle2, title: 'Cross-Device', desc: 'Tasks, quizzes & goals synced' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="glass-card p-4 text-left">
                <Icon className="mb-2 h-5 w-5" style={{ color: 'var(--accent)' }} />
                <div className="text-sm font-semibold text-[var(--text)]">{title}</div>
                <div className="mt-0.5 text-xs text-[var(--text-muted)]">{desc}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Auth card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="glass-card p-6 sm:p-8 lg:col-span-6"
        >
          {verificationEmail ? (
            <div className="py-4 text-center">
              <div
                className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
              >
                <Mail className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-[var(--text)]">Verify your email</h2>
              <p className="mt-2 text-sm text-[var(--text-muted)]">
                We sent a confirmation link to <strong>{verificationEmail}</strong>. Open it to
                activate your account, then sign in below.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVerificationEmail(null);
                  setMode('login');
                }}
                className="sh-btn-primary mt-6 w-full"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-[var(--text)]">
                    {mode === 'login'
                      ? 'Welcome back'
                      : mode === 'signup'
                        ? 'Create your account'
                        : 'Reset your password'}
                  </h2>
                  <p className="mt-0.5 text-sm text-[var(--text-muted)]">
                    {mode === 'login'
                      ? 'Sign in to access your synced study workspace.'
                      : mode === 'signup'
                        ? 'Free account backed by Supabase Authentication.'
                        : 'Enter your registered email to receive a reset link.'}
                  </p>
                </div>
              </div>

              {!isSupabaseConfigured && (
                <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-700 dark:text-amber-300">
                  Supabase environment variables are not configured in this build. You can still
                  explore every module in Review Preview Mode below.
                </div>
              )}

              {feedback && (
                <div
                  className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                    feedback.type === 'error'
                      ? 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300'
                      : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {feedback.text}
                </div>
              )}

              {mode === 'login' && (
                <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Email address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="email"
                        {...loginForm.register('email')}
                        placeholder="you@college.edu.in"
                        className="sh-input pl-9"
                      />
                    </div>
                    {loginForm.formState.errors.email && (
                      <p className="mt-1 text-xs text-red-500">
                        {loginForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-xs font-semibold text-[var(--text-secondary)]">
                        Password
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setFeedback(null);
                          setMode('forgot');
                        }}
                        className="text-xs font-medium hover:underline"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="password"
                        {...loginForm.register('password')}
                        placeholder="Enter your password"
                        className="sh-input pl-9"
                      />
                    </div>
                    {loginForm.formState.errors.password && (
                      <p className="mt-1 text-xs text-red-500">
                        {loginForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>

                  <button type="submit" disabled={submitting} className="sh-btn-primary w-full py-2.5">
                    {submitting ? 'Signing in…' : 'Sign In'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}

              {mode === 'signup' && (
                <form onSubmit={signupForm.handleSubmit(handleSignup)} className="space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                      <input
                        type="text"
                        {...signupForm.register('fullName')}
                        placeholder="Aarav Sharma"
                        className="sh-input pl-9"
                      />
                    </div>
                    {signupForm.formState.errors.fullName && (
                      <p className="mt-1 text-xs text-red-500">
                        {signupForm.formState.errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                        Email
                      </label>
                      <input
                        type="email"
                        {...signupForm.register('email')}
                        placeholder="you@example.com"
                        className="sh-input"
                      />
                      {signupForm.formState.errors.email && (
                        <p className="mt-1 text-xs text-red-500">
                          {signupForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                        Password
                      </label>
                      <input
                        type="password"
                        {...signupForm.register('password')}
                        placeholder="Min. 6 characters"
                        className="sh-input"
                      />
                      {signupForm.formState.errors.password && (
                        <p className="mt-1 text-xs text-red-500">
                          {signupForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                        Education level
                      </label>
                      <select {...signupForm.register('educationLevel')} className="sh-select">
                        {EDUCATION_LEVELS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                        Institution (optional)
                      </label>
                      <div className="relative">
                        <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                        <input
                          type="text"
                          {...signupForm.register('institution')}
                          placeholder="College / School"
                          className="sh-input pl-9"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Areas of interest
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {INTEREST_OPTIONS.map((tag) => {
                        const selected = interests.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleInterest(tag)}
                            className="rounded-full border px-3 py-1 text-xs font-medium transition"
                            style={{
                              borderColor: selected ? 'var(--accent)' : 'var(--border)',
                              backgroundColor: selected ? 'var(--accent-soft)' : 'var(--surface-subtle)',
                              color: selected ? 'var(--accent-text)' : 'var(--text-secondary)',
                            }}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button type="submit" disabled={submitting} className="sh-btn-primary w-full py-2.5">
                    {submitting ? 'Creating account…' : 'Create Free Account'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}

              {mode === 'forgot' && (
                <form onSubmit={resetForm.handleSubmit(handleReset)} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-[var(--text-secondary)]">
                      Registered email
                    </label>
                    <input
                      type="email"
                      {...resetForm.register('email')}
                      placeholder="you@example.com"
                      className="sh-input"
                    />
                    {resetForm.formState.errors.email && (
                      <p className="mt-1 text-xs text-red-500">
                        {resetForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <button type="submit" disabled={submitting} className="sh-btn-primary w-full py-2.5">
                    {submitting ? 'Sending link…' : 'Send Reset Link'}
                  </button>
                </form>
              )}

              <div className="mt-5 flex items-center justify-center gap-1 text-xs text-[var(--text-muted)]">
                {mode === 'login' ? (
                  <>
                    <span>New to Student Hub?</span>
                    <button
                      type="button"
                      onClick={() => {
                        setFeedback(null);
                        setMode('signup');
                      }}
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--accent-text)' }}
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setFeedback(null);
                      setMode('login');
                    }}
                    className="font-semibold hover:underline"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    Back to Sign In
                  </button>
                )}
              </div>

              <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={enterPreviewMode}
                  className="sh-btn-secondary w-full"
                >
                  <Eye className="h-4 w-4" />
                  Explore Full App (Review Preview Mode)
                </button>
                <p className="mt-2 text-center text-[11px] text-[var(--text-muted)]">
                  Preview mode saves changes locally in your browser without requiring credentials.
                </p>
              </div>
            </>
          )}
        </motion.div>
      </div>

      <footer className="mx-auto w-full max-w-6xl text-center text-xs text-[var(--text-muted)]">
        Student Hub — Free-first academic &amp; career ecosystem powered by Supabase &amp; React.
      </footer>
    </div>
  );
}
