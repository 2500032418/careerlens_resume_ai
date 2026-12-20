import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Shield,
  LogOut,
  RefreshCw,
  Trash2,
  Info,
  Save,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function SettingsPage() {
  const navigate = useNavigate();
  const {
    user,
    resumes,
    isDemoMode,
    backendStatus,
    checkBackendHealth,
    updateUserProfile,
    deleteResume,
    resetDemoData,
    logout,
  } = useApp();

  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [targetRole, setTargetRole] = useState(user.targetRole);
  const [location, setLocation] = useState(user.location);
  const [storeHistory, setStoreHistory] = useState(user.privacy.storeHistory);
  const [autoDelete, setAutoDelete] = useState(user.privacy.autoDeleteAfterDays);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || user.name,
      role: role.trim(),
      targetRole: targetRole.trim(),
      location: location.trim(),
      privacy: {
        ...user.privacy,
        storeHistory,
        autoDeleteAfterDays: Number(autoDelete),
      },
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          Settings
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Profile, Privacy &amp; Connection Status
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your account details, uploaded resumes, and backend integration settings.
        </p>
      </div>

      {/* System Status */}
      <div
        className={`rounded-2xl border p-5 text-xs ${
          backendStatus.connected
            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950'
            : 'border-blue-200 bg-blue-50/60 text-slate-700'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info
              className={`mt-0.5 h-5 w-5 shrink-0 ${
                backendStatus.connected ? 'text-emerald-600' : 'text-brand-blue'
              }`}
            />
            <div className="space-y-1">
              <p className="text-sm font-bold text-slate-900">
                Environment Mode:{' '}
                {backendStatus.connected
                  ? backendStatus.geminiConfigured
                    ? 'Live FastAPI + Gemini AI Connected'
                    : 'Live FastAPI Connected (Phase 2 Heuristic Mode)'
                  : isDemoMode
                  ? 'DEMO MODE (Sample Data)'
                  : 'Checking connection...'}
              </p>
              <p className="leading-relaxed">
                Backend URL: <code className="rounded bg-white px-1.5 py-0.5 text-slate-800">{backendStatus.url}</code>
                {' · '}Gemini API: <strong>{backendStatus.geminiConfigured ? 'Configured' : 'Not set'}</strong>
                {' · '}Supabase: <strong>{backendStatus.supabaseConfigured ? 'Configured' : 'Not set'}</strong>
              </p>
              {!backendStatus.connected && (
                <p className="leading-relaxed text-slate-600">
                  Make sure FastAPI is running on port 8000 (<code className="rounded bg-white px-1.5 py-0.5 text-slate-800">uvicorn app.main:app --reload --port 8000</code>) and click <strong>Re-check Connection</strong>.
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={checkBackendHealth}
            className="btn-secondary py-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Re-check Connection
          </button>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile */}
        <div className="card p-6 lg:col-span-7">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-brand-blue" />
            <h2 className="text-base font-bold text-slate-900">User Profile &amp; Account</h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="set-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="set-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="set-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Email Address
              </label>
              <input
                id="set-email"
                type="email"
                value={user.email}
                disabled
                className="input-field cursor-not-allowed bg-slate-100 text-slate-500"
              />
            </div>
            <div>
              <label htmlFor="set-role" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Current Status
              </label>
              <input
                id="set-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="set-target" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Target Role
              </label>
              <input
                id="set-target"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="input-field"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="set-location" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Location
              </label>
              <input
                id="set-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="input-field"
              />
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </div>
        </div>

        {/* Privacy */}
        <div className="card p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" />
            <h2 className="text-base font-bold text-slate-900">Privacy Settings</h2>
          </div>

          <div className="mt-5 space-y-4">
            <label className="flex cursor-pointer items-start justify-between gap-4 rounded-xl bg-slate-50 p-3.5">
              <div>
                <p className="text-sm font-semibold text-slate-900">Save Analysis History</p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Keep previous scores and reports for comparison.
                </p>
              </div>
              <input
                type="checkbox"
                checked={storeHistory}
                onChange={(e) => setStoreHistory(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
              />
            </label>

            <div>
              <label htmlFor="auto-delete" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Auto-delete uploaded resumes after
              </label>
              <select
                id="auto-delete"
                value={autoDelete}
                onChange={(e) => setAutoDelete(e.target.value)}
                className="input-field"
              >
                <option value={30}>30 days</option>
                <option value={90}>90 days</option>
                <option value={180}>180 days</option>
                <option value={0}>Manual deletion only</option>
              </select>
            </div>
          </div>
        </div>
      </form>

      {/* Document Management */}
      <div className="card p-6">
        <h2 className="text-base font-bold text-slate-900">Resume Management</h2>
        <p className="mt-1 text-xs text-slate-500">
          Remove uploaded documents from your workspace at any time.
        </p>

        <div className="mt-4 divide-y divide-slate-100">
          {resumes.length === 0 ? (
            <p className="py-4 text-xs text-slate-500">No uploaded documents stored.</p>
          ) : (
            resumes.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">{r.name}</p>
                  <p className="text-xs text-slate-500">
                    {r.type} · {r.size} · Uploaded {r.uploadedAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(r)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Session & Demo Controls */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="text-base font-bold text-slate-900">Session &amp; Demo Controls</h2>
          <p className="mt-1 text-xs text-slate-500">
            Restore initial sample records or sign out of your current session.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="btn-secondary"
          >
            <RefreshCw className="h-4 w-4" />
            Reset Demo Data
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete uploaded document?"
        description={`Remove "${deleteTarget?.name}" from your saved documents?`}
        confirmLabel="Delete Document"
        onConfirm={() => {
          if (deleteTarget) deleteResume(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={resetOpen}
        title="Reset all demo data?"
        description="This restores sample resumes, analyses, hidden skills, suggestions, and roadmap progress to their initial state."
        confirmLabel="Reset Data"
        variant="primary"
        onConfirm={() => {
          resetDemoData();
          setResetOpen(false);
        }}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
