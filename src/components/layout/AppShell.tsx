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
  MoreHorizontal,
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
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export function AppShell({ children }: { children: React.ReactNode }) {
  const { workspace, syncStatus, isPreviewMode, signOut } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );
  const location = useLocation();
  const navigate = useNavigate();
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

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
  const inMoreTab =
    !QUICK_MOBILE_TABS.some((t) => location.pathname.startsWith(t.to)) && location.pathname !== '/';

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-4 pb-4 pt-5">
        <NavLink to="/dashboard" className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
            style={{ backgroundColor: 'var(--accent)' }}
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
          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--surface-subtle)] text-[var(--text-muted)] lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick search button inside drawer on mobile */}
      <div className="px-3 pb-3 lg:hidden">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setSearchOpen(true);
          }}
          className="flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-xs text-[var(--text-muted)]"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-subtle)' }}
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search all 18 modules…</span>
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Primary navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="mb-4">
            <div className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)]">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    cn(
                      'group flex min-h-[38px] items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-colors',
                      isActive
                        ? ''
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

      <div className="border-t p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]" style={{ borderColor: 'var(--border)' }}>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="flex w-full items-center gap-2.5 rounded-2xl p-2 text-left transition hover:bg-[var(--surface-subtle)]"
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
      {/* Desktop Fixed Sidebar (264px) */}
      <aside
        className="no-print fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r lg:block"
        style={{
          backgroundColor: 'var(--sidebar-bg)',
          borderColor: 'var(--border)',
          backdropFilter: 'var(--glass-blur)',
          WebkitBackdropFilter: 'var(--glass-blur)',
        }}
      >
        {renderSidebarContent()}
      </aside>

      {/* Mobile Slide-Over Navigation Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', stiffness: 400, damping: 36 }}
              className="absolute inset-y-0 left-0 w-[288px] max-w-[85vw] border-r shadow-2xl"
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
      <div className="flex min-h-screen flex-col lg:pl-[264px]">
        {/* Top Bar (Clean single row on desktop; comfortable 2-row iOS header on mobile so title & theme pill never collide) */}
        <header
          className="no-print sticky top-0 z-30 border-b"
          style={{
            backgroundColor: 'var(--topbar-bg)',
            borderColor: 'var(--border)',
            backdropFilter: 'var(--glass-blur)',
            WebkitBackdropFilter: 'var(--glass-blur)',
          }}
        >
          <div className="flex h-14 items-center justify-between gap-2 px-3 sm:h-16 sm:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-[var(--text)] transition active:scale-95 lg:hidden"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
                aria-label="Open menu"
              >
                <Menu className="h-[18px] w-[18px]" />
              </button>
              <div className="min-w-0">
                <div className="truncate text-[15px] font-semibold tracking-tight text-[var(--text)]">
                  {currentNav?.label || 'Student Hub'}
                </div>
                <div className="hidden items-center gap-1.5 text-[11px] text-[var(--text-muted)] sm:flex">
                  {syncStatus === 'synced-v2' || syncStatus === 'synced-legacy' ? (
                    <>
                      <Cloud className="h-3 w-3 text-emerald-500" />
                      <span>{syncStatus === 'synced-v2' ? 'Synced to Supabase' : 'Synced (legacy schema)'}</span>
                    </>
                  ) : (
                    <>
                      <HardDrive className="h-3 w-3 text-amber-500" />
                      <span>{isPreviewMode ? 'Review preview · local' : 'Local cache'}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              {/* Quick jump search icon on mobile, pill on desktop */}
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border text-[var(--text-muted)] transition hover:text-[var(--text)] sm:h-auto sm:w-auto sm:gap-2 sm:px-3 sm:py-1.5 sm:text-xs"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--surface-solid)' }}
                aria-label="Quick navigation search"
              >
                <Search className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                <span className="hidden md:inline">Jump to…</span>
                <kbd className="hidden rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] font-semibold md:inline">
                  ⌘K
                </kbd>
              </button>

              {/* Single Unified Theme Selector — rendered ONCE in DOM (desktop right here; mobile slim sub-row below) */}
              {isDesktop && <ThemeSegmentedControl />}

              {/* Profile Avatar Trigger */}
              <div className="relative" ref={popoverRef}>
                <button
                  type="button"
                  id="profile-avatar-trigger"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full text-xs font-bold text-white ring-2 ring-transparent transition hover:ring-[var(--accent)] active:scale-95"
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
                      transition={{ duration: 0.15 }}
                      id="profile-popover"
                      className="absolute right-0 mt-2 w-64 rounded-2xl border p-2 shadow-xl"
                      style={{
                        backgroundColor: 'var(--surface-solid)',
                        borderColor: 'var(--border-strong)',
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
                          <span>View &amp; Edit Profile</span>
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
          </div>

          {/* Mobile clean full-width single theme bar (only rendered on < sm so DOM always has EXACTLY ONE control!) */}
          {!isDesktop && (
            <div className="px-3 pb-2.5">
              <ThemeSegmentedControl fullWidth />
            </div>
          )}
        </header>

        {/* Compact Preview Mode banner */}
        {isPreviewMode && (
          <div
            className="no-print flex items-center justify-between gap-2 border-b px-4 py-1.5 text-[11px] sm:px-6 sm:text-xs"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--border)',
              color: 'var(--accent-text)',
            }}
          >
            <span className="truncate">
              <strong>Preview Mode:</strong> Saved locally in this browser.
            </span>
            <button
              type="button"
              onClick={() => void signOut()}
              className="shrink-0 font-semibold underline underline-offset-2 hover:opacity-80"
            >
              Sign in
            </button>
          </div>
        )}

        {/* Active Page Content */}
        <main className="flex-1 px-4 pb-28 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-12">
          <div className="mx-auto w-full max-w-[1320px]">{children}</div>
        </main>

        {/* Native iOS Frosted Bottom Tab Bar (5 balanced slots including More drawer trigger) */}
        <nav
          aria-label="Mobile quick navigation"
          className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t px-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] pt-1.5 lg:hidden"
          style={{
            backgroundColor: 'var(--sidebar-bg)',
            borderColor: 'var(--border)',
            backdropFilter: 'var(--glass-blur)',
            WebkitBackdropFilter: 'var(--glass-blur)',
          }}
        >
          {QUICK_MOBILE_TABS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex min-w-[56px] flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition active:scale-95',
                  isActive ? '' : 'text-[var(--text-muted)]'
                )
              }
              style={({ isActive }) =>
                isActive ? { color: 'var(--accent-text)' } : undefined
              }
            >
              <Icon className="h-[20px] w-[20px]" strokeWidth={2.1} />
              <span>{label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={cn(
              'flex min-w-[56px] flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold transition active:scale-95',
              inMoreTab || drawerOpen ? '' : 'text-[var(--text-muted)]'
            )}
            style={inMoreTab || drawerOpen ? { color: 'var(--accent-text)' } : undefined}
          >
            <MoreHorizontal className="h-[20px] w-[20px]" strokeWidth={2.1} />
            <span>More</span>
          </button>
        </nav>
      </div>

      {/* Command Search Palette Modal */}
      <AnimatePresence>
        {searchOpen && (
          <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-16 sm:pt-24">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSearchOpen(false)}
              className="absolute inset-0 bg-black/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border shadow-2xl"
              style={{ backgroundColor: 'var(--surface-solid)', borderColor: 'var(--border-strong)' }}
            >
              <div className="flex items-center gap-2.5 border-b px-4 py-3" style={{ borderColor: 'var(--border)' }}>
                <Search className="h-4 w-4 text-[var(--text-muted)]" />
                <input
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Jump to any module…"
                  className="w-full bg-transparent text-[15px] text-[var(--text)] outline-none placeholder:text-[var(--text-muted)] sm:text-sm"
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
                      className="flex min-h-[42px] w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-[var(--text)] hover:bg-[var(--surface-subtle)]"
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
