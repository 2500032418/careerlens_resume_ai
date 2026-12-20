import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Mail,
  Lock,
  User,
  Info,
  CheckCircle2,
  ShieldCheck,
  Lightbulb,
  Rocket,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useApp } from '../context/AppContext';

export function AuthPage({ mode = 'login' }) {
  const navigate = useNavigate();
  const { login, addToast } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const isSignup = mode === 'signup';
  const isForgot = mode === 'forgot';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (isForgot) {
      setResetSent(true);
      addToast('Password reset link simulated (Demo Mode).', 'info');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (isSignup) {
      if (!name.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    login(email.trim(), name.trim() || undefined);
    navigate('/dashboard');
  };

  const handleDemoGoogle = () => {
    addToast('Google OAuth activates after Supabase setup in Phase 6. Entering Demo Mode.', 'info');
    login('ananya.sharma@example.com', 'Ananya Sharma');
    navigate('/dashboard');
  };

  return (
    <div className="dashboard-canvas flex min-h-screen flex-col lg:flex-row">
      {/* Left Brand Showcase Panel */}
      <div className="relative flex flex-col justify-between overflow-hidden bg-navy-950 p-8 text-white dark-grid-pattern lg:w-[46%] lg:p-12">
        <div className="pointer-events-none absolute inset-0 hero-spotlight" />

        <div className="relative">
          <Link to="/">
            <Logo dark />
          </Link>
          <h1 className="mt-10 font-display text-3xl font-extrabold leading-tight tracking-tight lg:text-4xl">
            Turn your resume into an{' '}
            <span className="text-gradient-brand">honest, interview-proof</span>{' '}
            career plan.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300">
            Analyze job descriptions, verify AI findings with Human-in-the-Loop controls, finish paused projects, and upgrade every bullet without inventing a single fact.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: ShieldCheck, label: 'HITL Skill Verification catches AI mistakes', color: 'text-amber-300' },
              { icon: Lightbulb, label: 'Hidden Skill Discovery surfaces buried strengths', color: 'text-cyan-300' },
              { icon: Rocket, label: 'Project Finisher locks bullets until work is done', color: 'text-violet-300' },
            ].map(({ icon: Icon, label, color }) => (
              <div
                key={label}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-xs font-medium text-slate-200 backdrop-blur-md"
              >
                <Icon className={`h-4 w-4 shrink-0 ${color}`} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-10 rounded-2xl border border-white/10 bg-navy-900/75 p-4 text-xs text-slate-300 backdrop-blur-md">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-cyan" />
            <p className="leading-relaxed">
              <strong className="text-white">Supabase Auth Ready:</strong> Configure{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-200">
                VITE_SUPABASE_URL
              </code>{' '}
              and{' '}
              <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-200">
                VITE_SUPABASE_ANON_KEY
              </code>{' '}
              in Phase 6 for live user accounts and Google OAuth.
            </p>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="card animate-fade-up w-full max-w-md p-7 sm:p-9">
          <h2 className="font-display text-2xl font-extrabold text-slate-900">
            {isForgot
              ? 'Reset your password'
              : isSignup
              ? 'Create your account'
              : 'Welcome back'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {isForgot
              ? 'Enter your email and we will send recovery instructions.'
              : isSignup
              ? 'Start exploring your true job fit with CareerLens AI.'
              : 'Sign in to access your analyses, HITL checks, and roadmap.'}
          </p>

          {resetSent ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-sm font-semibold text-emerald-900">Check your inbox</p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800">
                    In Demo Mode, password reset emails are simulated for <strong>{email}</strong>. Once Supabase Auth is connected, real reset links will be sent automatically.
                  </p>
                </div>
              </div>
              <Link to="/login" className="btn-primary mt-5 w-full justify-center">
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              {isSignup && (
                <div>
                  <label htmlFor="auth-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ananya Sharma"
                      className="input-field pl-10"
                      autoComplete="name"
                    />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field pl-10"
                    autoComplete="email"
                  />
                </div>
              </div>

              {!isForgot && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="auth-password" className="text-xs font-semibold text-slate-700">
                      Password
                    </label>
                    {!isSignup && (
                      <Link
                        to="/forgot-password"
                        className="text-xs font-semibold text-brand-blue hover:underline"
                      >
                        Forgot password?
                      </Link>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="auth-password"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="input-field pl-10"
                      autoComplete={isSignup ? 'new-password' : 'current-password'}
                    />
                  </div>
                </div>
              )}

              {isSignup && (
                <div>
                  <label htmlFor="auth-confirm" className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="auth-confirm"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="input-field pl-10"
                      autoComplete="new-password"
                    />
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </div>
              )}

              <button type="submit" className="btn-primary w-full justify-center py-3">
                {isForgot ? 'Send Reset Instructions' : isSignup ? 'Create Account' : 'Sign In'}
                <ArrowRight className="h-4 w-4" />
              </button>

              {!isForgot && (
                <>
                  <div className="relative my-4 flex items-center">
                    <div className="flex-1 border-t border-slate-200" />
                    <span className="px-3 text-xs font-medium text-slate-400">or</span>
                    <div className="flex-1 border-t border-slate-200" />
                  </div>

                  <button
                    type="button"
                    onClick={handleDemoGoogle}
                    className="btn-secondary w-full justify-center py-2.5"
                  >
                    Continue with Google (Demo Mode)
                  </button>
                </>
              )}
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            {isForgot ? (
              <Link to="/login" className="font-semibold text-brand-blue hover:underline">
                Return to Login
              </Link>
            ) : isSignup ? (
              <>
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-brand-blue hover:underline">
                  Sign in
                </Link>
              </>
            ) : (
              <>
                Don&apos;t have an account?{' '}
                <Link to="/signup" className="font-semibold text-brand-blue hover:underline">
                  Create one
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
