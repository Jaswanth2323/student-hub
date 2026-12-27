import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Activity,
  BookOpen,
  Code2,
  ClipboardCheck,
  Sparkles,
  Landmark,
  CheckSquare,
  CalendarDays,
  Calculator,
  Briefcase,
  FileText,
  Award,
  Users,
  Newspaper,
  TrendingUp,
  UserCircle2,
  Settings,
  Menu,
  X,
  LogOut,
  Cloud,
  HardDrive,
  Search,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ThemeSegmentedControl } from '../ThemeSegmentedControl';
import { cn, getInitials } from '../../lib/utils';

interface NavGroup {
  label: string;
  items: Array<{
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
  }>;
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/activity', label: 'My Activity', icon: Activity },
    ],
  },
  {
    label: 'Learn',
    items: [
      { to: '/resources', label: 'Learning Resources', icon: BookOpen },
      { to: '/coding', label: 'Coding & DSA', icon: Code2 },
      { to: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
      { to: '/assistant', label: 'AI Assistant', icon: Sparkles },
      { to: '/upsc', label: 'UPSC Preparation', icon: Landmark },
    ],
  },
  {
    label: 'Productivity',
    items: [
      { to: '/planner', label: 'Study Planner', icon: CheckSquare },
      { to: '/timetable', label: 'Timetable', icon: CalendarDays },
      { to: '/tools', label: 'Student Tools', icon: Calculator },
    ],
  },
  {
    label: 'Career',
    items: [
      { to: '/career', label: 'Career & Placements', icon: Briefcase },
      { to: '/resume', label: 'Resume Builder', icon: FileText },
      { to: '/opportunities', label: 'Scholarships', icon: Award },
    ],
  },
  {
    label: 'Community',
    items: [
      { to: '/community', label: 'Student Community', icon: Users },
      { to: '/updates', label: 'Updates & News', icon: Newspaper },
      { to: '/markets', label: 'Market Information', icon: TrendingUp },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/profile', label: 'Profile', icon: UserCircle2 },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const QUICK_MOBILE_TABS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/planner', label: 'Planner', icon: CheckSquare },
  { to: '/resources', label: 'Learn', icon: BookOpen },
  { to: '/quizzes', label: 'Quizzes', icon: ClipboardCheck },
  { to: '/tools', label: 'Tools', icon: Calculator },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AppShell({ children }: { children: React.ReactNode }) {
  const { workspace, syncStatus, isPreviewMode, signOut } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDrawerOpen(false);
    setProfileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setProfileOpen(false);
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const currentNav = ALL_NAV_ITEMS.find((item) => location.pathname.startsWith(item.to));
  const filteredNav = ALL_NAV_ITEMS.filter((item) =>
    item.label.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const displayName = workspace.profile.full_name || 'Student';
  const initials = getInitials(displayName);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-5 pt-5">
        <NavLink to="/dashboard" className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-md"
            style={{ background: 'linear-gradient(135deg, var(--accent), #8b5cf6)' }}
          >
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[15px] font-bold tracking-tight text-[var(--text)]">Student Hub</div>
            <div className="text-[11px] font-medium text-[var(--text-muted)]">All-in-One Workspace</div>
          </div>
        </NavLink>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          className="rounded-xl p-1.5 text-[var(--text-muted)] hover:bg-[var(--surface-subtle)] lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Primary navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-5">
            <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all',
                      isActive
                        ? 'shadow-xs'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]'
                    )
                  }
                  style={({ isActive }) =>
                    isActive
                      ? {
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-text)',
                          fontWeight: 600,
                        }
                      : undefined
                  }
                >
                  <Icon className="h-[17px] w-[17px] shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t p-3" style={{ borderColor: 'var(--border)' }}>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex w-full items-center gap-3 rounded-2xl p-2 text-left transition hover:bg-[var(--surface-subtle)]"
        >
          {workspace.profile.avatar_url ? (
            <img
              src={workspace.profile.avatar_url}
              alt={displayName}
              className="h-9 w-9 rounded-full object-cover ring-1 ring-[var(--border)]"
            />
          ) : (
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-semibold text-[var(--text)]">{displayName}</div>
            <div className="truncate text-[11px] text-[var(--text-muted)]">
              {workspace.profile.education_level}
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full" style={{ backgroundColor: 'var(--bg)' }}>
      {/* Desktop Fixed Sidebar (280px) */}
      <aside
        className="no-print fixed inset-y-0 left-0 z-40 hidden w-[280px] border-r lg:block"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--border)',
          backdropFilter: 'blur(20px)',
        }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="absolute inset-y-0 left-0 w-[284px] max-w-[85vw] border-r shadow-2xl"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border)',
              }}
            >
              {renderSidebarContent()}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex min-h-screen flex-col lg:pl-[280px]">
        {/* Top Bar */}
        <header
          className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b px-3 sm:px-6"
          style={{
            backgroundColor: 'var(--sidebar-bg)',
            borderColor: 'var(--border)',
            backdropFilter: 'blur(20px) saturate(160%)',
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[var(--text)] hover:bg-[var(--surface-subtle)] lg:hidden"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden min-w-0 sm:block">
              <div className="truncate text-sm font-semibold text-[var(--text)]">
                {currentNav?.label || 'Student Hub'}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                {syncStatus === 'synced-v2' || syncStatus === 'synced-legacy' ? (
                  <>
                    <Cloud className="h-3 w-3 text-emerald-500" />
                    <span>{syncStatus === 'synced-v2' ? 'Synced to Supabase' : 'Synced (legacy schema)'}</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="h-3 w-3 text-amber-500" />
                    <span>{isPreviewMode ? 'Review preview · local storage' : 'Local cache'}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick jump search button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden items-center gap-2 rounded-xl border px-3 py-1.5 text-xs text-[var(--text-muted)] transition hover:text-[var(--text)] md:flex"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
              aria-label="Quick navigation search"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Jump to…</span>
              <kbd className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold">
                ⌘K
              </kbd>
            </button>

            {/* Single Unified Theme Selector (Default | Day | Night) */}
            <ThemeSegmentedControl />

            {/* Profile Avatar Trigger */}
            <div className="relative" ref={popoverRef}>
              <button
                type="button"
                id="profile-avatar-trigger"
                onClick={() => setProfileOpen((v) => !v)}
                className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold text-white ring-2 ring-transparent transition hover:ring-[var(--accent)]"
                style={{ backgroundColor: 'var(--accent)' }}
                aria-label="Open profile menu"
                aria-expanded={profileOpen}
              >
                {workspace.profile.avatar_url ? (
                  <img
                    src={workspace.profile.avatar_url}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials
                )}
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    id="profile-popover"
                    className="absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-xl"
                    style={{
                      backgroundColor: 'var(--surface-solid)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <div className="border-b px-3 py-2.5" style={{ borderColor: 'var(--border)' }}>
                      <div className="truncate text-sm font-semibold text-[var(--text)]">
                        {displayName}
                      </div>
                      <div className="truncate text-xs text-[var(--text-muted)]">
                        {workspace.profile.email || 'Local review session'}
                      </div>
                      <div
                        className="mt-1.5 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-text)' }}
                      >
                        {workspace.profile.education_level}
                      </div>
                    </div>
                    <div className="mt-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/profile');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                      >
                        <UserCircle2 className="h-4 w-4 text-[var(--text-muted)]" />
                        <span>View & Edit Profile</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          navigate('/settings');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                      >
                        <Settings className="h-4 w-4 text-[var(--text-muted)]" />
                        <span>Account Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          void signOut();
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-red-500 hover:bg-red-500/10"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>{isPreviewMode ? 'Exit Preview / Sign In' : 'Sign Out'}</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Preview mode honest banner */}
        {isPreviewMode && (
          <div
            className="no-print flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs sm:px-6"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border)',
              color: 'var(--accent-text)',
            }}
          >
            <span>
              <strong>Review Preview Mode:</strong> Changes save locally in this browser. Sign in with Supabase to enable cross-device PostgreSQL cloud sync & community posting.
            </span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="rounded-lg px-2.5 py-1 font-semibold underline underline-offset-2 hover:opacity-80"
            >
              Sign in / Create account
            </button>
          </div>
        )}

        {/* Active Page Content */}
        <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-10">
          <div className="mx-auto w-full max-w-[1360px]">{children}</div>
        </main>

        {/* Mobile Bottom Quick Navigation */}
        <nav
          aria-label="Mobile quick navigation"
          className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t px-1 py-1.5 lg:hidden"
          style={{
            backgroundColor: 'var(--sidebar-bg)',
            borderColor: 'var(--border)',
            backdropFilter: 'blur(20px)',
          }}
        >
          {QUICK_MOBILE_TABS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex min-w-[56px] flex-col items-center gap-0.5 rounded-xl px-2 py-1 text-[10px] font-semibold transition',
                  isActive ? '' : 'text-[var(--text-muted)]'
                )
              }
              style={({ isActive }) =>
                isActive ? { color: 'var(--accent-text)', backgroundColor: 'var(--accent-soft)' } : undefined
              }
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Command Search Palette Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-20">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl"
              style={{ backgroundColor: 'var(--surface-solid)', borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2 border-b px-4 py-3" style={{ borderColor: 'var(--border)' }}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jump to any module (e.g. Quizzes, Resume, UPSC)..."
                  className="w-full bg-transparent text-sm text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
                />
              </div>
              <div className="max-h-72 overflow-y-auto p-2">
                {filteredNav.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-[var(--text-muted)]">
                    No matching modules found.
                  </p>
                ) : (
                  filteredNav.map(({ to, label, icon: Icon }) => (
                    <button
                      key={to}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(to);
                      }}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                    >
                      <Icon className="h-4 w-4 text-[var(--text-muted)]" />
                      <span className="flex-1 font-medium">{label}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
