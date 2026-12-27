import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { ActivityPage } from './pages/ActivityPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { CodingPage } from './pages/CodingPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { AssistantPage } from './pages/AssistantPage';
import { UpscPage } from './pages/UpscPage';
import { PlannerPage } from './pages/PlannerPage';
import { TimetablePage } from './pages/TimetablePage';
import { ToolsPage } from './pages/ToolsPage';
import { CareerPage } from './pages/CareerPage';
import { ResumeBuilderPage } from './pages/ResumeBuilderPage';
import { OpportunitiesPage } from './pages/OpportunitiesPage';
import { CommunityPage } from './pages/CommunityPage';
import { UpdatesPage } from './pages/UpdatesPage';
import { MarketsPage } from './pages/MarketsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

function AppRouter() {
  const { authLoading, isAuthenticated, isPreviewMode } = useApp();

  if (authLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="flex flex-col items-center gap-3">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-[var(--border)] border-t-[var(--accent)]" />
          <span className="text-xs font-medium text-[var(--text-muted)]">Loading Student Hub…</span>
        </div>
      </div>
    );
  }

  const canEnterApp = isAuthenticated || isPreviewMode;

  if (!canEnterApp) {
    return (
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/auth" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/activity" element={<ActivityPage />} />
        <Route path="/resources" element={<ResourcesPage />} />
        <Route path="/coding" element={<CodingPage />} />
        <Route path="/quizzes" element={<QuizzesPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/upsc" element={<UpscPage />} />
        <Route path="/planner" element={<PlannerPage />} />
        <Route path="/timetable" element={<TimetablePage />} />
        <Route path="/tools" element={<ToolsPage />} />
        <Route path="/career" element={<CareerPage />} />
        <Route path="/resume" element={<ResumeBuilderPage />} />
        <Route path="/opportunities" element={<OpportunitiesPage />} />
        <Route path="/community" element={<CommunityPage />} />
        <Route path="/updates" element={<UpdatesPage />} />
        <Route path="/markets" element={<MarketsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AppProvider>
            <HashRouter>
              <AppRouter />
            </HashRouter>
          </AppProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
