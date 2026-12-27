import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { uid } from '../lib/utils';
import { useTheme } from './ThemeContext';
import { useToast } from './ToastContext';
import type {
  ActivityLog,
  EducationLevel,
  FlashcardItem,
  QuizAttempt,
  ResumeData,
  StudySession,
  StudyTask,
  TaskPriority,
  ThemeMode,
  TimetableEntry,
  UpscNote,
  UserPreferences,
  UserProfile,
} from '../types';

export interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  educationLevel: EducationLevel;
  institution?: string;
  interests?: string[];
}

export interface PersistedWorkspace {
  profile: UserProfile;
  preferences: UserPreferences;
  tasks: StudyTask[];
  sessions: StudySession[];
  timetable: TimetableEntry[];
  bookmarks: string[];
  recentlyViewed: string[];
  codingProgress: string[];
  upscChecked: string[];
  upscNotes: UpscNote[];
  upscDailyGoal: number;
  quizAttempts: QuizAttempt[];
  activities: ActivityLog[];
  savedOpportunities: string[];
  flashcards: FlashcardItem[];
  quickNotes: string;
  examCountdown: { label: string; date: string } | null;
  resume: ResumeData;
}

const DEFAULT_RESUME: ResumeData = {
  template: 'minimal',
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  github: '',
  summary: '',
  education: [{ degree: '', institution: '', year: '', score: '' }],
  experience: [{ role: '', company: '', duration: '', points: '' }],
  projects: [{ name: '', tech: '', link: '', description: '' }],
  skills: '',
  certifications: '',
};

const createDefaultWorkspace = (userId: string, email = '', fullName = '', educationLevel: EducationLevel = 'Undergraduate'): PersistedWorkspace => ({
  profile: {
    id: userId,
    full_name: fullName,
    email,
    avatar_url: null,
    education_level: educationLevel,
    institution: '',
    interests: ['Programming', 'Career Prep'],
    bio: '',
    target_exam: '',
    daily_goal_minutes: 120,
  },
  preferences: {
    theme_mode: 'default',
    pomodoro_focus_minutes: 25,
    pomodoro_break_minutes: 5,
    email_notifications: true,
    exam_reminders: true,
  },
  tasks: [],
  sessions: [],
  timetable: [],
  bookmarks: [],
  recentlyViewed: [],
  codingProgress: [],
  upscChecked: [],
  upscNotes: [],
  upscDailyGoal: 6,
  quizAttempts: [],
  activities: [],
  savedOpportunities: [],
  flashcards: [],
  quickNotes: '',
  examCountdown: null,
  resume: { ...DEFAULT_RESUME, fullName, email },
});

const STORAGE_PREFIX = 'sh_v2_workspace_';

function readLocalWorkspace(scope: string, fallback: PersistedWorkspace): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + scope);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      preferences: { ...fallback.preferences, ...(parsed.preferences ?? {}) },
      resume: { ...fallback.resume, ...(parsed.resume ?? {}) },
    };
  } catch {
    return fallback;
  }
}

function writeLocalWorkspace(scope: string, data: PersistedWorkspace) {
  try {
    localStorage.setItem(STORAGE_PREFIX + scope, JSON.stringify(data));
  } catch {
    // ignore storage quota errors
  }
}

type SyncStatus = 'local-preview' | 'syncing' | 'synced-v2' | 'synced-legacy' | 'offline';

interface AppContextValue {
  user: User | null;
  authLoading: boolean;
  isAuthenticated: boolean;
  isPreviewMode: boolean;
  syncStatus: SyncStatus;
  workspace: PersistedWorkspace;
  signUp: (payload: SignupPayload) => Promise<{ error?: string; needsVerification?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
  enterPreviewMode: () => void;
  updateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  uploadAvatar: (file: File) => Promise<{ error?: string }>;
  updatePreferences: (patch: Partial<UserPreferences>) => Promise<void>;
  addTask: (input: { title: string; notes?: string; subject_name: string; priority: TaskPriority; due_date?: string | null }) => Promise<void>;
  updateTask: (id: string, patch: Partial<StudyTask>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  recordSession: (durationMinutes: number, mode: 'focus' | 'break', subjectName?: string) => Promise<void>;
  addTimetableEntry: (entry: Omit<TimetableEntry, 'id'>) => void;
  deleteTimetableEntry: (id: string) => void;
  toggleBookmark: (id: string, title?: string) => void;
  markResourceViewed: (id: string) => void;
  toggleCodingTopic: (id: string, title?: string) => void;
  toggleUpscTopic: (key: string) => void;
  addUpscNote: (note: Omit<UpscNote, 'id' | 'created_at'>) => void;
  deleteUpscNote: (id: string) => void;
  setUpscDailyGoal: (hours: number) => void;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'completed_at'>) => Promise<void>;
  toggleSavedOpportunity: (id: string, title?: string) => void;
  addFlashcard: (card: Omit<FlashcardItem, 'id'>) => void;
  deleteFlashcard: (id: string) => void;
  setQuickNotes: (text: string) => void;
  setExamCountdown: (val: { label: string; date: string } | null) => void;
  updateResume: (resume: ResumeData) => void;
  logActivity: (action: string, category: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const PREVIEW_KEY = 'sh_v2_preview_active';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { setThemeMode } = useTheme();
  const { showToast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isPreviewMode, setIsPreviewMode] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(PREVIEW_KEY) === 'true' || localStorage.getItem(PREVIEW_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('local-preview');
  const [workspace, setWorkspace] = useState<PersistedWorkspace>(() =>
    readLocalWorkspace('preview', createDefaultWorkspace('preview', '', 'Student'))
  );
  const legacySaveTimer = useRef<number | null>(null);

  const scope = user ? user.id : 'preview';

  const mutateWorkspace = useCallback(
    (updater: (prev: PersistedWorkspace) => PersistedWorkspace) => {
      setWorkspace((prev) => {
        const next = updater(prev);
        writeLocalWorkspace(scope, next);
        return next;
      });
    },
    [scope]
  );

  // Sync legacy student_data table as a fallback when v2 tables aren't migrated yet
  const scheduleLegacySync = useCallback(
    (data: PersistedWorkspace, activeUser: User) => {
      if (!supabase) return;
      if (legacySaveTimer.current) window.clearTimeout(legacySaveTimer.current);
      legacySaveTimer.current = window.setTimeout(async () => {
        try {
          await supabase!.from('student_data').upsert({
            user_id: activeUser.id,
            tasks: data.tasks.map((t) => ({
              id: t.id,
              title: t.title,
              due: t.due_date ?? '',
              priority: t.priority,
              done: t.completed,
            })),
            profile: {
              name: data.profile.full_name,
              type: data.profile.education_level,
            },
            sessions: data.sessions.filter((s) => s.mode === 'focus').length,
            updated_at: new Date().toISOString(),
          });
        } catch {
          // silently keep local cache
        }
      }, 600);
    },
    []
  );

  const loadUserWorkspace = useCallback(
    async (activeUser: User) => {
      const meta = activeUser.user_metadata ?? {};
      const fallback = createDefaultWorkspace(
        activeUser.id,
        activeUser.email ?? '',
        (meta.full_name as string) || (activeUser.email?.split('@')[0] ?? 'Student'),
        ((meta.education_level as EducationLevel) || 'Undergraduate')
      );
      const cached = readLocalWorkspace(activeUser.id, fallback);
      setWorkspace(cached);

      if (!supabase) {
        setSyncStatus('offline');
        return;
      }

      setSyncStatus('syncing');
      try {
        const [profileRes, prefsRes, tasksRes, sessionsRes, quizRes, activityRes] = await Promise.all([
          supabase.from('profiles').select('*').eq('id', activeUser.id).maybeSingle(),
          supabase.from('user_preferences').select('*').eq('user_id', activeUser.id).maybeSingle(),
          supabase.from('study_tasks').select('*').eq('user_id', activeUser.id).order('created_at', { ascending: false }),
          supabase.from('study_sessions').select('*').eq('user_id', activeUser.id).order('completed_at', { ascending: false }).limit(100),
          supabase.from('quiz_attempts').select('*').eq('user_id', activeUser.id).order('completed_at', { ascending: false }).limit(50),
          supabase.from('user_activities').select('*').eq('user_id', activeUser.id).order('created_at', { ascending: false }).limit(30),
        ]);

        const v2Available = !profileRes.error && !tasksRes.error;
        if (v2Available) {
          const nextProfile: UserProfile = profileRes.data
            ? {
                ...cached.profile,
                ...profileRes.data,
                email: activeUser.email ?? cached.profile.email,
              }
            : cached.profile;
          const nextPrefs: UserPreferences = prefsRes.data
            ? {
                theme_mode: prefsRes.data.theme_mode as ThemeMode,
                pomodoro_focus_minutes: prefsRes.data.pomodoro_focus_minutes,
                pomodoro_break_minutes: prefsRes.data.pomodoro_break_minutes,
                email_notifications: prefsRes.data.email_notifications,
                exam_reminders: prefsRes.data.exam_reminders,
              }
            : cached.preferences;
          if (prefsRes.data?.theme_mode) {
            setThemeMode(prefsRes.data.theme_mode as ThemeMode);
          }

          const merged: PersistedWorkspace = {
            ...cached,
            profile: nextProfile,
            preferences: nextPrefs,
            tasks: (tasksRes.data ?? []) as StudyTask[],
            sessions: (sessionsRes.data ?? []) as StudySession[],
            quizAttempts: (quizRes.data ?? []) as QuizAttempt[],
            activities: (activityRes.data ?? []) as ActivityLog[],
          };
          setWorkspace(merged);
          writeLocalWorkspace(activeUser.id, merged);
          setSyncStatus('synced-v2');
          return;
        }

        // Graceful fallback to legacy student_data table
        const legacyRes = await supabase
          .from('student_data')
          .select('*')
          .eq('user_id', activeUser.id)
          .maybeSingle();

        if (!legacyRes.error && legacyRes.data) {
          const legacyTasks = Array.isArray(legacyRes.data.tasks)
            ? (legacyRes.data.tasks as Array<Record<string, unknown>>).map((t) => ({
                id: String(t.id ?? uid()),
                title: String(t.title ?? 'Task'),
                notes: '',
                subject_name: 'General',
                priority: (['Low', 'Normal', 'High'].includes(String(t.priority))
                  ? String(t.priority)
                  : 'Normal') as TaskPriority,
                due_date: t.due ? String(t.due) : null,
                completed: Boolean(t.done),
                completed_at: t.done ? new Date().toISOString() : null,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }))
            : cached.tasks;
          const legacyProfile = legacyRes.data.profile as { name?: string; type?: string } | undefined;
          const merged: PersistedWorkspace = {
            ...cached,
            profile: {
              ...cached.profile,
              full_name: legacyProfile?.name || cached.profile.full_name,
              email: activeUser.email ?? cached.profile.email,
            },
            tasks: legacyTasks,
          };
          setWorkspace(merged);
          writeLocalWorkspace(activeUser.id, merged);
          setSyncStatus('synced-legacy');
        } else {
          setSyncStatus('offline');
        }
      } catch {
        setSyncStatus('offline');
      }
    },
    [setThemeMode]
  );

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        setIsPreviewMode(false);
        void loadUserWorkspace(sessionUser);
      }
      setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (nextUser) {
        setIsPreviewMode(false);
        try {
          sessionStorage.removeItem(PREVIEW_KEY);
          localStorage.removeItem(PREVIEW_KEY);
        } catch {
          // ignore
        }
        void loadUserWorkspace(nextUser);
      } else if (!isPreviewMode) {
        setSyncStatus('local-preview');
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadUserWorkspace, isPreviewMode]);

  const enterPreviewMode = useCallback(() => {
    setIsPreviewMode(true);
    setSyncStatus('local-preview');
    try {
      localStorage.setItem(PREVIEW_KEY, 'true');
    } catch {
      // ignore
    }
    const localData = readLocalWorkspace(
      'preview',
      createDefaultWorkspace('preview', 'preview@studenthub.local', 'Demo Student', 'Engineering')
    );
    writeLocalWorkspace('preview', localData);
    setWorkspace(localData);
    showToast('Opened Review Preview Mode (stored locally in your browser).', 'info');
  }, [showToast]);

  const logActivity = useCallback(
    (action: string, category: string) => {
      const entry: ActivityLog = {
        id: uid(),
        action,
        category,
        created_at: new Date().toISOString(),
      };
      mutateWorkspace((prev) => ({
        ...prev,
        activities: [entry, ...prev.activities].slice(0, 40),
      }));
      if (user && supabase && syncStatus === 'synced-v2') {
        void supabase.from('user_activities').insert({
          user_id: user.id,
          action,
          category,
        });
      }
    },
    [mutateWorkspace, user, syncStatus]
  );

  const signUp = async (payload: SignupPayload) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email: payload.email.trim(),
      password: payload.password,
      options: {
        emailRedirectTo: `${window.location.origin}${window.location.pathname}`,
        data: {
          full_name: payload.fullName.trim(),
          education_level: payload.educationLevel,
          institution: payload.institution?.trim() || '',
          interests: payload.interests ?? [],
        },
      },
    });
    if (error) return { error: error.message };
    const needsVerification = !data.session;
    return { needsVerification };
  };

  const signIn = async (email: string, password: string) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) return { error: error.message };
    showToast('Welcome back to Student Hub!', 'success');
    return {};
  };

  const signOut = async () => {
    if (supabase && user) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setIsPreviewMode(false);
    try {
      sessionStorage.removeItem(PREVIEW_KEY);
      localStorage.removeItem(PREVIEW_KEY);
    } catch {
      // ignore
    }
    setSyncStatus('local-preview');
    showToast('Signed out safely.', 'info');
  };

  const sendPasswordReset = async (email: string) => {
    if (!supabase) return { error: 'Supabase is not configured.' };
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}${window.location.pathname}#/auth`,
    });
    if (error) return { error: error.message };
    return {};
  };

  const updatePassword = async (password: string) => {
    if (!supabase || !user) return { error: 'Sign in with a verified Supabase account first.' };
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return { error: error.message };
    showToast('Password updated successfully.', 'success');
    return {};
  };

  const updateProfile = async (patch: Partial<UserProfile>) => {
    let updated: PersistedWorkspace | null = null;
    mutateWorkspace((prev) => {
      updated = {
        ...prev,
        profile: { ...prev.profile, ...patch, updated_at: new Date().toISOString() },
      };
      return updated;
    });

    if (user && supabase && updated) {
      if (syncStatus === 'synced-v2') {
        const { error } = await supabase.from('profiles').upsert({
          id: user.id,
          full_name: (updated as PersistedWorkspace).profile.full_name,
          avatar_url: (updated as PersistedWorkspace).profile.avatar_url ?? null,
          education_level: (updated as PersistedWorkspace).profile.education_level,
          institution: (updated as PersistedWorkspace).profile.institution,
          interests: (updated as PersistedWorkspace).profile.interests,
          bio: (updated as PersistedWorkspace).profile.bio,
          target_exam: (updated as PersistedWorkspace).profile.target_exam,
          daily_goal_minutes: (updated as PersistedWorkspace).profile.daily_goal_minutes,
        });
        if (error) {
          showToast('Saved locally; cloud sync reported an error.', 'error');
          return;
        }
      } else {
        scheduleLegacySync(updated, user);
      }
    }
    logActivity('Updated profile details', 'profile');
    showToast('Profile saved.', 'success');
  };

  const uploadAvatar = async (file: File): Promise<{ error?: string }> => {
    if (file.size > 2 * 1024 * 1024) {
      return { error: 'Please choose an image smaller than 2 MB.' };
    }
    if (user && supabase && syncStatus === 'synced-v2') {
      const ext = file.name.split('.').pop() || 'png';
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
      if (!error) {
        const { data } = supabase.storage.from('avatars').getPublicUrl(path);
        await updateProfile({ avatar_url: data.publicUrl });
        return {};
      }
    }
    // Local preview fallback using Data URL
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          void updateProfile({ avatar_url: reader.result });
          resolve({});
        } else {
          resolve({ error: 'Could not read image file.' });
        }
      };
      reader.onerror = () => resolve({ error: 'Could not read image file.' });
      reader.readAsDataURL(file);
    });
  };

  const updatePreferences = async (patch: Partial<UserPreferences>) => {
    let nextPrefs: UserPreferences | null = null;
    mutateWorkspace((prev) => {
      nextPrefs = { ...prev.preferences, ...patch };
      return { ...prev, preferences: nextPrefs };
    });
    if (patch.theme_mode) {
      setThemeMode(patch.theme_mode);
    }
    if (user && supabase && syncStatus === 'synced-v2' && nextPrefs) {
      await supabase.from('user_preferences').upsert({
        user_id: user.id,
        ...(nextPrefs as UserPreferences),
      });
    }
  };

  const addTask = async (input: {
    title: string;
    notes?: string;
    subject_name: string;
    priority: TaskPriority;
    due_date?: string | null;
  }) => {
    const now = new Date().toISOString();
    const task: StudyTask = {
      id: uid(),
      title: input.title.trim(),
      notes: input.notes?.trim() || '',
      subject_name: input.subject_name.trim() || 'General',
      priority: input.priority,
      due_date: input.due_date || null,
      completed: false,
      completed_at: null,
      created_at: now,
      updated_at: now,
    };

    let updated: PersistedWorkspace | null = null;
    mutateWorkspace((prev) => {
      updated = { ...prev, tasks: [task, ...prev.tasks] };
      return updated;
    });

    if (user && supabase && updated) {
      if (syncStatus === 'synced-v2') {
        await supabase.from('study_tasks').insert({
          id: task.id,
          user_id: user.id,
          title: task.title,
          notes: task.notes,
          subject_name: task.subject_name,
          priority: task.priority,
          due_date: task.due_date,
          completed: false,
        });
      } else {
        scheduleLegacySync(updated, user);
      }
    }
    logActivity(`Added task: ${task.title}`, 'planner');
    showToast('Task added to your planner.', 'success');
  };

  const updateTask = async (id: string, patch: Partial<StudyTask>) => {
    let updated: PersistedWorkspace | null = null;
    let targetTitle = '';
    mutateWorkspace((prev) => {
      const nextTasks = prev.tasks.map((t) => {
        if (t.id !== id) return t;
        targetTitle = patch.title ?? t.title;
        return {
          ...t,
          ...patch,
          completed_at:
            patch.completed === undefined
              ? t.completed_at
              : patch.completed
                ? new Date().toISOString()
                : null,
          updated_at: new Date().toISOString(),
        };
      });
      updated = { ...prev, tasks: nextTasks };
      return updated;
    });

    if (user && supabase && updated) {
      if (syncStatus === 'synced-v2') {
        await supabase
          .from('study_tasks')
          .update({
            ...patch,
            completed_at:
              patch.completed === undefined
                ? undefined
                : patch.completed
                  ? new Date().toISOString()
                  : null,
          })
          .eq('id', id)
          .eq('user_id', user.id);
      } else {
        scheduleLegacySync(updated, user);
      }
    }
    if (patch.completed === true && targetTitle) {
      logActivity(`Completed task: ${targetTitle}`, 'planner');
    }
  };

  const deleteTask = async (id: string) => {
    let updated: PersistedWorkspace | null = null;
    mutateWorkspace((prev) => {
      updated = { ...prev, tasks: prev.tasks.filter((t) => t.id !== id) };
      return updated;
    });
    if (user && supabase && updated) {
      if (syncStatus === 'synced-v2') {
        await supabase.from('study_tasks').delete().eq('id', id).eq('user_id', user.id);
      } else {
        scheduleLegacySync(updated, user);
      }
    }
    showToast('Task removed.', 'info');
  };

  const recordSession = async (durationMinutes: number, mode: 'focus' | 'break', subjectName = 'Focus Session') => {
    const session: StudySession = {
      id: uid(),
      duration_minutes: durationMinutes,
      mode,
      subject_name: subjectName,
      completed_at: new Date().toISOString(),
    };
    let updated: PersistedWorkspace | null = null;
    mutateWorkspace((prev) => {
      updated = { ...prev, sessions: [session, ...prev.sessions].slice(0, 200) };
      return updated;
    });
    if (user && supabase && updated) {
      if (syncStatus === 'synced-v2') {
        await supabase.from('study_sessions').insert({
          id: session.id,
          user_id: user.id,
          subject_name: session.subject_name,
          duration_minutes: session.duration_minutes,
          mode: session.mode,
        });
      } else {
        scheduleLegacySync(updated, user);
      }
    }
    if (mode === 'focus') {
      logActivity(`Completed ${durationMinutes}m focus session`, 'productivity');
      showToast(`${durationMinutes}-minute focus session logged!`, 'success');
    }
  };

  const addTimetableEntry = (entry: Omit<TimetableEntry, 'id'>) => {
    mutateWorkspace((prev) => ({
      ...prev,
      timetable: [...prev.timetable, { ...entry, id: uid() }],
    }));
    showToast('Class/study slot added.', 'success');
  };

  const deleteTimetableEntry = (id: string) => {
    mutateWorkspace((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((e) => e.id !== id),
    }));
    showToast('Slot removed.', 'info');
  };

  const toggleBookmark = (id: string, title?: string) => {
    mutateWorkspace((prev) => {
      const exists = prev.bookmarks.includes(id);
      if (!exists && title) {
        showToast(`Bookmarked ${title}`, 'success');
      } else if (exists) {
        showToast('Removed bookmark.', 'info');
      }
      return {
        ...prev,
        bookmarks: exists ? prev.bookmarks.filter((b) => b !== id) : [...prev.bookmarks, id],
      };
    });
  };

  const markResourceViewed = (id: string) => {
    mutateWorkspace((prev) => ({
      ...prev,
      recentlyViewed: [id, ...prev.recentlyViewed.filter((r) => r !== id)].slice(0, 12),
    }));
  };

  const toggleCodingTopic = (id: string, title?: string) => {
    mutateWorkspace((prev) => {
      const exists = prev.codingProgress.includes(id);
      if (!exists && title) {
        logActivity(`Completed coding topic: ${title}`, 'coding');
      }
      return {
        ...prev,
        codingProgress: exists
          ? prev.codingProgress.filter((c) => c !== id)
          : [...prev.codingProgress, id],
      };
    });
  };

  const toggleUpscTopic = (key: string) => {
    mutateWorkspace((prev) => {
      const exists = prev.upscChecked.includes(key);
      return {
        ...prev,
        upscChecked: exists
          ? prev.upscChecked.filter((k) => k !== key)
          : [...prev.upscChecked, key],
      };
    });
  };

  const addUpscNote = (note: Omit<UpscNote, 'id' | 'created_at'>) => {
    mutateWorkspace((prev) => ({
      ...prev,
      upscNotes: [{ ...note, id: uid(), created_at: new Date().toISOString() }, ...prev.upscNotes],
    }));
    logActivity(`Added UPSC note: ${note.title}`, 'upsc');
    showToast('UPSC note saved.', 'success');
  };

  const deleteUpscNote = (id: string) => {
    mutateWorkspace((prev) => ({
      ...prev,
      upscNotes: prev.upscNotes.filter((n) => n.id !== id),
    }));
  };

  const setUpscDailyGoal = (hours: number) => {
    mutateWorkspace((prev) => ({ ...prev, upscDailyGoal: Math.min(16, Math.max(1, hours)) }));
  };

  const recordQuizAttempt = async (attempt: Omit<QuizAttempt, 'id' | 'completed_at'>) => {
    const saved: QuizAttempt = {
      ...attempt,
      id: uid(),
      completed_at: new Date().toISOString(),
    };
    mutateWorkspace((prev) => ({
      ...prev,
      quizAttempts: [saved, ...prev.quizAttempts].slice(0, 50),
    }));
    if (user && supabase && syncStatus === 'synced-v2') {
      await supabase.from('quiz_attempts').insert({
        id: saved.id,
        user_id: user.id,
        category: saved.category,
        difficulty: saved.difficulty,
        total_questions: saved.total_questions,
        correct_count: saved.correct_count,
        score_percent: saved.score_percent,
        duration_seconds: saved.duration_seconds,
        question_ids: saved.question_ids,
      });
    }
    logActivity(`Scored ${saved.score_percent}% on ${saved.category} quiz`, 'quiz');
  };

  const toggleSavedOpportunity = (id: string, title?: string) => {
    mutateWorkspace((prev) => {
      const exists = prev.savedOpportunities.includes(id);
      if (!exists && title) showToast(`Saved ${title}`, 'success');
      return {
        ...prev,
        savedOpportunities: exists
          ? prev.savedOpportunities.filter((x) => x !== id)
          : [...prev.savedOpportunities, id],
      };
    });
  };

  const addFlashcard = (card: Omit<FlashcardItem, 'id'>) => {
    mutateWorkspace((prev) => ({
      ...prev,
      flashcards: [...prev.flashcards, { ...card, id: uid() }],
    }));
    showToast('Flashcard added.', 'success');
  };

  const deleteFlashcard = (id: string) => {
    mutateWorkspace((prev) => ({
      ...prev,
      flashcards: prev.flashcards.filter((c) => c.id !== id),
    }));
  };

  const setQuickNotes = (text: string) => {
    mutateWorkspace((prev) => ({ ...prev, quickNotes: text }));
  };

  const setExamCountdown = (val: { label: string; date: string } | null) => {
    mutateWorkspace((prev) => ({ ...prev, examCountdown: val }));
    if (val) showToast('Exam reminder saved.', 'success');
  };

  const updateResume = (resume: ResumeData) => {
    mutateWorkspace((prev) => ({ ...prev, resume }));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        isPreviewMode,
        syncStatus,
        workspace,
        signUp,
        signIn,
        signOut,
        sendPasswordReset,
        updatePassword,
        enterPreviewMode,
        updateProfile,
        uploadAvatar,
        updatePreferences,
        addTask,
        updateTask,
        deleteTask,
        recordSession,
        addTimetableEntry,
        deleteTimetableEntry,
        toggleBookmark,
        markResourceViewed,
        toggleCodingTopic,
        toggleUpscTopic,
        addUpscNote,
        deleteUpscNote,
        setUpscDailyGoal,
        recordQuizAttempt,
        toggleSavedOpportunity,
        addFlashcard,
        deleteFlashcard,
        setQuickNotes,
        setExamCountdown,
        updateResume,
        logActivity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
