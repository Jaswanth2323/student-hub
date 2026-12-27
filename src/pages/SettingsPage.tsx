import { useState } from 'react';
import { Shield, Lock, Bell, Palette, Database, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/Common';
import { isSupabaseConfigured, AI_ENDPOINT, MARKET_API_URL } from '../lib/supabase';

export function SettingsPage() {
  const { workspace, updatePreferences, updatePassword, isAuthenticated, syncStatus, signOut } = useApp();
  const { themeMode, resolvedTheme } = useTheme();
  const { showToast } = useToast();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [updatingPw, setUpdatingPw] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setUpdatingPw(true);
    const res = await updatePassword(newPassword);
    setUpdatingPw(false);
    if (res.error) {
      showToast(res.error, 'error');
    } else {
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        badge="Account"
        title="Settings & System Status"
        subtitle="Manage preferences, password security, and review live backend integration status."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Appearance note (no duplicate toggle — points cleanly to the single unified pill in the top header!) */}
        <div className="glass-card p-5">
          <div className="mb-3 flex items-center gap-2">
            <Palette className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">Appearance Mode</h2>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Active selection: <strong className="capitalize">{themeMode}</strong>{' '}
            <span className="text-[var(--text-muted)]">(rendering {resolvedTheme} theme)</span>.
          </p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            Use the single merged <strong>Theme</strong> button in the top navigation bar to cycle through <strong>Default → Day → Night</strong> globally across every module. Your choice persists across refreshes.
          </p>
        </div>

        {/* Notifications & Pomodoro defaults */}
        <div className="glass-card space-y-4 p-5">
          <div className="flex items-center gap-2">
            <Bell className="h-4.5 w-4.5" style={{ color: 'var(--success)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">Preferences</h2>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-[var(--text)]">
            <span>Exam deadline reminders</span>
            <input
              type="checkbox"
              checked={workspace.preferences.exam_reminders}
              onChange={(e) => void updatePreferences({ exam_reminders: e.target.checked })}
              className="h-4.5 w-4.5 accent-teal-700 dark:accent-teal-400"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-[var(--text)]">
            <span>Weekly study summary alerts</span>
            <input
              type="checkbox"
              checked={workspace.preferences.email_notifications}
              onChange={(e) => void updatePreferences({ email_notifications: e.target.checked })}
              className="h-4.5 w-4.5 accent-teal-700 dark:accent-teal-400"
            />
          </label>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="text-xs text-[var(--text-muted)]">
              Default Focus (min)
              <input
                type="number"
                min={5}
                max={90}
                value={workspace.preferences.pomodoro_focus_minutes}
                onChange={(e) =>
                  void updatePreferences({
                    pomodoro_focus_minutes: Math.min(90, Math.max(5, Number(e.target.value) || 25)),
                  })
                }
                className="sh-input mt-1"
              />
            </label>
            <label className="text-xs text-[var(--text-muted)]">
              Default Break (min)
              <input
                type="number"
                min={1}
                max={30}
                value={workspace.preferences.pomodoro_break_minutes}
                onChange={(e) =>
                  void updatePreferences({
                    pomodoro_break_minutes: Math.min(30, Math.max(1, Number(e.target.value) || 5)),
                  })
                }
                className="sh-input mt-1"
              />
            </label>
          </div>
        </div>

        {/* Password Security */}
        <form onSubmit={handlePasswordChange} className="glass-card space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Lock className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">Change Password</h2>
          </div>
          {!isAuthenticated ? (
            <p className="text-xs text-[var(--text-muted)]">
              Sign in with your Supabase account to update login credentials securely via Supabase Auth.
            </p>
          ) : (
            <>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min. 6 characters)"
                className="sh-input"
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="sh-input"
              />
              <button type="submit" disabled={updatingPw} className="sh-btn-primary text-xs">
                {updatingPw ? 'Updating…' : 'Update Password'}
              </button>
            </>
          )}
        </form>

        {/* Honest Integrations & Security Status */}
        <div className="glass-card space-y-3 p-5">
          <div className="flex items-center gap-2">
            <Database className="h-4.5 w-4.5" style={{ color: 'var(--accent)' }} />
            <h2 className="text-base font-semibold text-[var(--text)]">Integration Status</h2>
          </div>
          <ul className="space-y-2 text-xs">
            <li className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border)' }}>
              <span className="text-[var(--text-secondary)]">Supabase Auth &amp; Database</span>
              <span className={isSupabaseConfigured ? 'font-semibold text-emerald-500' : 'font-semibold text-amber-500'}>
                {isSupabaseConfigured ? 'Configured' : 'Missing env'}
              </span>
            </li>
            <li className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border)' }}>
              <span className="text-[var(--text-secondary)]">Current Sync Mode</span>
              <span className="font-semibold capitalize text-[var(--text)]">{syncStatus}</span>
            </li>
            <li className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border)' }}>
              <span className="text-[var(--text-secondary)]">AI Edge Function (VITE_AI_ENDPOINT)</span>
              <span className={AI_ENDPOINT ? 'font-semibold text-emerald-500' : 'font-semibold text-amber-500'}>
                {AI_ENDPOINT ? 'Connected' : 'Not configured'}
              </span>
            </li>
            <li className="flex items-center justify-between rounded-xl border px-3 py-2" style={{ borderColor: 'var(--border)' }}>
              <span className="text-[var(--text-secondary)]">Market Data Proxy (VITE_MARKET_API_URL)</span>
              <span className={MARKET_API_URL ? 'font-semibold text-emerald-500' : 'font-semibold text-amber-500'}>
                {MARKET_API_URL ? 'Connected' : 'Not configured'}
              </span>
            </li>
          </ul>
          <div className="flex items-center justify-between pt-2">
            <span className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)]">
              <Shield className="h-3.5 w-3.5" /> No service_role keys in frontend
            </span>
            <button type="button" onClick={() => void signOut()} className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:underline">
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
