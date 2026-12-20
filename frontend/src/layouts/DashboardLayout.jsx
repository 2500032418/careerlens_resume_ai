import { useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FilePlus2,
  FolderOpen,
  History,
  Compass,
  Rocket,
  Wand2,
  Lightbulb,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  Plus,
  Sparkles,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { DemoBanner } from '../components/DemoBanner';
import { useApp } from '../context/AppContext';

const NAV_GROUPS = [
  {
    title: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
      { to: '/analyze', label: 'New Analysis', icon: FilePlus2 },
      { to: '/resumes', label: 'My Resumes', icon: FolderOpen },
      { to: '/history', label: 'Analysis History', icon: History },
    ],
  },
  {
    title: 'AI & Truth Guard',
    items: [
      { to: '/skill-verification', label: 'Skill Verification', icon: ShieldCheck, badgeType: 'hitl' },
      { to: '/hidden-skills', label: 'Hidden Skills', icon: Lightbulb, badgeType: 'hidden' },
      { to: '/improve', label: 'Resume Improvement', icon: Wand2 },
    ],
  },
  {
    title: 'Growth & Account',
    items: [
      { to: '/project-finisher', label: 'Project Finisher', icon: Rocket },
      { to: '/roadmap', label: 'Skill Development', icon: Compass },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard Overview',
  '/analyze': 'New Resume Analysis',
  '/skill-verification': 'HITL Skill Verification',
  '/resumes': 'My Resumes',
  '/history': 'Analysis History',
  '/hidden-skills': 'Hidden Skill Discovery',
  '/improve': 'Resume Improvement Studio',
  '/project-finisher': 'Project Finisher Studio',
  '/roadmap': 'Skill Development Roadmap',
  '/settings': 'Settings & Status',
};

export function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout, hiddenSkills, pendingVerification, backendStatus, isDemoMode } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const pendingHiddenCount = hiddenSkills.filter((h) => h.status === 'pending').length;
  const pendingVerificationCount = pendingVerification?.items
    ? pendingVerification.items.filter((i) => i.status === 'pending').length
    : 0;

  const pageTitle = location.pathname.startsWith('/analysis/')
    ? 'Analysis Report'
    : location.pathname.startsWith('/skill-verification/')
    ? 'HITL Skill Verification'
    : ROUTE_TITLES[location.pathname] || 'CareerLens AI';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const statusMeta = !isDemoMode
    ? backendStatus.geminiConfigured
      ? {
          dot: 'bg-emerald-500',
          bg: 'border-emerald-200/80 bg-emerald-50/80 text-emerald-800',
          text: 'Gemini AI Live',
        }
      : {
          dot: 'bg-blue-500',
          bg: 'border-blue-200/80 bg-blue-50/80 text-blue-800',
          text: 'FastAPI Heuristic',
        }
    : {
        dot: 'bg-amber-500',
        bg: 'border-amber-200/80 bg-amber-50/80 text-amber-800',
        text: 'Demo Mode',
      };

  const initials = user.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
        <Link to="/" className="focus:outline-none">
          <Logo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-4 pt-4 pb-2">
        <Link
          to="/analyze"
          onClick={() => setSidebarOpen(false)}
          className="btn-primary w-full justify-center py-2.5"
        >
          <Plus className="h-4 w-4" />
          Start New Analysis
        </Link>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3" aria-label="Dashboard navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              {group.title}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ to, label, icon: Icon, badgeType }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `group relative flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-gradient-to-r from-blue-50 to-indigo-50/60 font-semibold text-brand-blue shadow-[inset_0_0_0_1px_rgba(59,130,246,0.12)]'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-brand-blue" />
                      )}
                      <span className="flex items-center gap-3">
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            isActive
                              ? 'text-brand-blue'
                              : 'text-slate-400 group-hover:text-slate-700'
                          }`}
                        />
                        {label}
                      </span>
                      {badgeType === 'hidden' && pendingHiddenCount > 0 && (
                        <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-[10px] font-bold text-cyan-800">
                          {pendingHiddenCount}
                        </span>
                      )}
                      {badgeType === 'hitl' && pendingVerificationCount > 0 && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 ring-1 ring-amber-200">
                          {pendingVerificationCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <div className="mb-1.5 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-brand-blue via-brand-indigo to-brand-violet text-xs font-bold text-white shadow-sm">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-slate-900">{user.name}</p>
            <p className="truncate text-[11px] text-slate-500">{user.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="dashboard-canvas relative flex min-h-screen overflow-x-hidden">
      {/* Ambient background glow orbs */}
      <div className="pointer-events-none fixed -top-32 left-1/3 h-96 w-96 rounded-full bg-blue-400/10 blur-3xl" />
      <div className="pointer-events-none fixed bottom-0 right-10 h-96 w-96 rounded-full bg-violet-400/10 blur-3xl" />

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200/80 bg-white/95 backdrop-blur-xl shadow-[1px_0_16px_rgba(15,23,42,0.04)] lg:fixed lg:inset-y-0 lg:z-30 lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/45 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-50 w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <DemoBanner />

        {/* Mobile Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200/75 bg-white/85 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm hover:bg-slate-50"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Logo size="sm" />
          <Link
            to="/analyze"
            className="rounded-xl bg-gradient-to-b from-blue-500 to-blue-600 p-2 text-white shadow-sm"
            aria-label="New analysis"
          >
            <Plus className="h-4 w-4" />
          </Link>
        </header>

        {/* Desktop Command Top Bar */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between border-b border-slate-200/70 bg-white/75 px-8 backdrop-blur-xl lg:flex">
          <div className="flex items-center gap-2.5">
            <span className="text-xs font-medium text-slate-400">CareerLens</span>
            <span className="text-slate-300">/</span>
            <span className="text-sm font-bold text-slate-800">{pageTitle}</span>
          </div>

          <div className="flex items-center gap-3">
            {pendingVerificationCount > 0 && (
              <Link
                to={
                  pendingVerification?.verificationId
                    ? `/skill-verification/${pendingVerification.verificationId}`
                    : '/skill-verification'
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {pendingVerificationCount} HITL Check Pending
              </Link>
            )}

            <Link
              to="/settings"
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-85 ${statusMeta.bg}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusMeta.dot} animate-pulse-soft`} />
              {statusMeta.text}
            </Link>

            <Link
              to="/project-finisher"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-blue-200 hover:text-brand-blue"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-violet" />
              Project Finisher
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
