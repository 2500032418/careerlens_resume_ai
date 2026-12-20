import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Compass,
  FilePlus2,
  Lightbulb,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wand2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SCORE_TREND_DATA } from '../data/demoData';

export function DashboardPage() {
  const {
    user,
    analyses,
    hiddenSkills,
    improvements,
    roadmap,
    pendingVerification,
    isDemoMode,
  } = useApp();

  const pendingVerificationCount = pendingVerification?.items
    ? pendingVerification.items.filter((i) => i.status === 'pending').length
    : 0;
  const topMissingSkill = analyses[0]?.skills?.missing?.[0]?.name || null;

  const totalAnalyses = analyses.length;
  const averageScore = totalAnalyses
    ? Math.round(analyses.reduce((sum, a) => sum + a.overallScore, 0) / totalAnalyses)
    : 0;
  const confirmedHidden = hiddenSkills.filter(
    (s) => s.status === 'confirmed' || s.status === 'edited'
  ).length;
  const skillsIdentified =
    (analyses[0]?.skills.strong.length || 0) +
    (analyses[0]?.skills.partial.length || 0) +
    (analyses[0]?.skills.transferable.length || 0) +
    confirmedHidden;
  const improvementsCompleted = improvements.filter(
    (i) => i.status === 'accepted' || i.status === 'edited'
  ).length;
  const completedTasks = roadmap.filter((t) => t.completed).length;
  const roadmapPercent = roadmap.length
    ? Math.round((completedTasks / roadmap.length) * 100)
    : 0;
  const pendingHidden = hiddenSkills.filter((h) => h.status === 'pending').length;

  const summaryCards = [
    {
      label: 'Total Analyses',
      value: totalAnalyses,
      helper: 'Saved reports',
      icon: BarChart3,
      accent: 'bg-blue-50 text-brand-blue ring-1 ring-blue-100',
      topBar: 'from-blue-500 to-cyan-400',
    },
    {
      label: 'Average Match Score',
      value: `${averageScore}%`,
      helper: 'Indicative relevance',
      icon: Target,
      accent: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
      topBar: 'from-emerald-500 to-teal-400',
    },
    {
      label: 'Skills Identified',
      value: skillsIdentified,
      helper: `${confirmedHidden} verified hidden`,
      icon: Sparkles,
      accent: 'bg-violet-50 text-brand-violet ring-1 ring-violet-100',
      topBar: 'from-violet-500 to-indigo-400',
    },
    {
      label: 'Improvements Done',
      value: improvementsCompleted,
      helper: `of ${improvements.length} Truth Guard edits`,
      icon: CheckCircle2,
      accent: 'bg-cyan-50 text-cyan-600 ring-1 ring-cyan-100',
      topBar: 'from-cyan-500 to-blue-400',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Executive Welcome Header */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-6 text-white shadow-card sm:p-8">
        <div className="pointer-events-none absolute inset-0 hero-spotlight opacity-80" />
        <div className="pointer-events-none absolute inset-0 dark-grid-pattern opacity-60" />
        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
              <Sparkles className="h-3.5 w-3.5" />
              Career Readiness Workspace
            </span>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Welcome back, {user.name.split(' ')[0]}!
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Ready to improve your career readiness? Upload a resume for HITL verification, uncover hidden skills, or finish a paused project.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link to="/project-finisher" className="btn-ghost-dark py-2.5">
              <Rocket className="h-4 w-4 text-violet-300" />
              Finish Project
            </Link>
            <Link to="/analyze" className="btn-primary py-2.5 shadow-glow">
              <FilePlus2 className="h-4 w-4" />
              Start New Analysis
            </Link>
          </div>
        </div>
      </section>

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map(({ label, value, helper, icon: Icon, accent, topBar }) => (
          <div
            key={label}
            className="card-hover relative overflow-hidden p-5"
          >
            <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${topBar}`} />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-500">{label}</p>
                <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-slate-900">
                  {value}
                </p>
                <p className="mt-1 text-xs font-medium text-slate-400">{helper}</p>
              </div>
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Chart + Roadmap Progress */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Job Match Score Trend</h2>
              <p className="text-xs text-slate-500">
                {isDemoMode
                  ? 'Sample relevance scores across recent target roles (Demo Mode)'
                  : 'Indicative relevance scores across your recent target roles'}
              </p>
            </div>
            <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
              <TrendingUp className="h-3.5 w-3.5" />
              +16 pts since Nov
            </span>
          </div>

          <div className="mt-6 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={SCORE_TREND_DATA} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="scoreFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[40, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 14px 30px rgba(15,23,42,0.1)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value}%`, 'Match Score']}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#3B82F6"
                  strokeWidth={2.75}
                  fill="url(#scoreFill)"
                  activeDot={{ r: 6, fill: '#3B82F6', stroke: '#FFFFFF', strokeWidth: 2.5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card flex flex-col justify-between p-6 lg:col-span-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Skill Development Progress</h2>
            <p className="mt-1 text-xs text-slate-500">
              7 / 15 / 30-day learning roadmap status
            </p>

            <div className="mt-6">
              <div className="flex items-end justify-between">
                <span className="font-display text-4xl font-extrabold tabular-nums text-slate-900">
                  {roadmapPercent}%
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {completedTasks} / {roadmap.length} tasks done
                </span>
              </div>
              <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-blue via-brand-indigo to-brand-violet transition-all duration-500"
                  style={{ width: `${roadmapPercent}%` }}
                />
              </div>
            </div>

            <div className="mt-6 space-y-2.5 text-xs">
              {['7-day', '15-day', '30-day'].map((horizon) => {
                const items = roadmap.filter((t) => t.horizon === horizon);
                const done = items.filter((t) => t.completed).length;
                return (
                  <div
                    key={horizon}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5"
                  >
                    <span className="font-semibold capitalize text-slate-700">
                      {horizon} Plan
                    </span>
                    <span className="font-medium text-slate-500">
                      {done} of {items.length} done
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <Link to="/roadmap" className="btn-secondary mt-6 w-full justify-center">
            <Compass className="h-4 w-4" />
            Open Roadmap
          </Link>
        </div>
      </section>

      {/* Recent Analyses + Recommended Next Steps */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Resume Analyses</h2>
            <Link
              to="/history"
              className="text-xs font-semibold text-brand-blue transition-colors hover:text-indigo-600 hover:underline"
            >
              View all
            </Link>
          </div>

          {analyses.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 p-8 text-center">
              <p className="text-sm font-semibold text-slate-700">No analyses yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Upload a resume and job description to get started.
              </p>
              <Link to="/analyze" className="btn-primary mt-4">
                Start New Analysis
              </Link>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {analyses.slice(0, 4).map((analysis) => (
                <div
                  key={analysis.id}
                  className="group flex flex-wrap items-center justify-between gap-4 rounded-xl px-2 py-3.5 transition-colors hover:bg-slate-50/80"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {analysis.jobTitle}
                      </p>
                      {analysis.hitlVerified && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                          HITL
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {analysis.company} · {analysis.date} · {analysis.skills.missing.length} gaps
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold tabular-nums ring-1 ${
                        analysis.overallScore >= 80
                          ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                          : analysis.overallScore >= 65
                          ? 'bg-blue-50 text-brand-blue ring-blue-200'
                          : 'bg-amber-50 text-amber-700 ring-amber-200'
                      }`}
                    >
                      {analysis.overallScore}%
                    </span>
                    <Link
                      to={`/analysis/${analysis.id}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-all group-hover:border-blue-200 group-hover:text-brand-blue"
                    >
                      View
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">Recommended Next Steps</h2>
          <p className="mt-1 text-xs text-slate-500">
            Highest-impact actions to boost your readiness honestly
          </p>

          <div className="mt-4 space-y-2.5">
            {pendingVerificationCount > 0 && (
              <Link
                to={
                  pendingVerification?.verificationId
                    ? `/skill-verification/${pendingVerification.verificationId}`
                    : '/skill-verification'
                }
                className="group flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5 transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:bg-amber-50 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900">
                    Complete {pendingVerificationCount} HITL skill check(s)
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Verify inconsistencies before finalizing your match score.
                  </p>
                </div>
              </Link>
            )}

            <Link
              to="/hidden-skills"
              className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-50/40 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600 ring-1 ring-cyan-100">
                <Lightbulb className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  Review {pendingHidden} inferred hidden skills
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Confirm or reject abilities discovered inside your projects.
                </p>
              </div>
            </Link>

            <Link
              to="/improve"
              className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-50/40 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-brand-violet ring-1 ring-violet-100">
                <Wand2 className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  Polish weak resume bullets
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Accept or edit truthful rewrites backed by Resume Truth Guard.
                </p>
              </div>
            </Link>

            <Link
              to="/project-finisher"
              className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50/40 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <Rocket className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  Finish paused resume projects
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Turn half-built projects into portfolio showcases with locked bullets.
                </p>
              </div>
            </Link>

            <Link
              to="/roadmap"
              className="group flex items-start gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:bg-blue-50/40 hover:shadow-sm"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue ring-1 ring-blue-100">
                <Compass className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900">
                  {topMissingSkill
                    ? `Close top missing skill: ${topMissingSkill}`
                    : 'Track your 7 / 15 / 30-day roadmap'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  Follow prioritized tasks generated from your identified skill gaps.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
