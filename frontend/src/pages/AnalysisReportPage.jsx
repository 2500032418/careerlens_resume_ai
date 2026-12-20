import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  ArrowLeftRight,
  XCircle,
  Lightbulb,
  Wand2,
  Compass,
  Info,
  Sparkles,
  Briefcase,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ScoreRing } from '../components/ScoreRing';
import { StatusBadge } from '../components/StatusBadge';
import { SCORING_WEIGHTS } from '../data/demoData';

export function AnalysisReportPage() {
  const { id } = useParams();
  const { analyses } = useApp();
  const [activeSkillTab, setActiveSkillTab] = useState('strong');

  const analysis = analyses.find((a) => a.id === id) || analyses[0];

  if (!analysis) {
    return (
      <div className="card p-10 text-center">
        <p className="text-base font-bold text-slate-900">No analysis report found</p>
        <p className="mt-1 text-sm text-slate-500">
          Start a new analysis to see your resume intelligence breakdown.
        </p>
        <Link to="/analyze" className="btn-primary mt-5">
          Start New Analysis
        </Link>
      </div>
    );
  }

  const breakdownChartData = SCORING_WEIGHTS.map((w) => ({
    name: w.label.replace(' & Qualifications', '').replace(' & Technologies', ''),
    score: analysis.scoreBreakdown[w.key] ?? 0,
    weight: w.weight,
    color: w.color,
  }));

  const skillTabs = [
    {
      key: 'strong',
      label: 'Strong Match',
      count: analysis.skills.strong.length,
      icon: CheckCircle2,
      color: 'text-emerald-600',
      badge: 'bg-emerald-50 text-emerald-700',
      barColor: 'bg-emerald-500',
      description: 'Skills clearly supported by concrete evidence on your resume.',
    },
    {
      key: 'partial',
      label: 'Partial Match',
      count: analysis.skills.partial.length,
      icon: AlertTriangle,
      color: 'text-amber-600',
      badge: 'bg-amber-50 text-amber-700',
      barColor: 'bg-amber-500',
      description: 'Skills mentioned or implied, but lacking strong project or depth evidence.',
    },
    {
      key: 'transferable',
      label: 'Transferable',
      count: analysis.skills.transferable.length,
      icon: ArrowLeftRight,
      color: 'text-violet-600',
      badge: 'bg-violet-50 text-violet-700',
      barColor: 'bg-violet-500',
      description: 'Related abilities demonstrated through adjacent projects or coursework.',
    },
    {
      key: 'missing',
      label: 'Missing from Resume',
      count: analysis.skills.missing.length,
      icon: XCircle,
      color: 'text-rose-600',
      badge: 'bg-rose-50 text-rose-700',
      barColor: 'bg-rose-500',
      description: 'Requirements where no supporting evidence was found.',
    },
  ];

  const activeTabMeta = skillTabs.find((t) => t.key === activeSkillTab);
  const activeSkillsList = analysis.skills[activeSkillTab] || [];

  return (
    <div className="space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <Link
            to="/history"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to History
          </Link>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            {analysis.jobTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {analysis.company} · Analyzed {analysis.date} · Source: {analysis.resumeName}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link to="/hidden-skills" className="btn-secondary">
            <Lightbulb className="h-4 w-4 text-cyan-600" />
            Hidden Skills
          </Link>
          <Link to="/improve" className="btn-secondary">
            <Wand2 className="h-4 w-4 text-brand-violet" />
            Improve Resume
          </Link>
          <Link to="/roadmap" className="btn-primary">
            <Compass className="h-4 w-4" />
            Learning Roadmap
          </Link>
        </div>
      </div>

      {/* HITL Verification Status Banner (shown when analysis used human-verified skills) */}
      {analysis.hitlVerified && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-5 py-3.5 text-xs text-emerald-950">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
            <span>
              <strong className="font-semibold">Human-in-the-Loop Verified:</strong>{' '}
              {analysis.hitlSummary || 'Your skill verification decisions were applied to this analysis.'}
            </span>
          </div>
          <Link
            to="/skill-verification"
            className="font-semibold text-emerald-800 underline decoration-emerald-400 underline-offset-2 hover:text-emerald-950"
          >
            Verification details
          </Link>
        </div>
      )}

      {/* A. Overall Match Score & Weighted Breakdown */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card flex flex-col items-center justify-center p-6 text-center lg:col-span-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Overall Job Match Score
          </p>
          <div className="mt-5">
            <ScoreRing
              score={analysis.overallScore}
              size={180}
              strokeWidth={14}
              label="Match"
              sublabel="Prototype Model"
            />
          </div>
          <div className="mt-5 flex items-start gap-2 rounded-xl bg-slate-50 p-3.5 text-left text-xs text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
            <p className="leading-relaxed">
              This is an <strong>indicative resume-to-job relevance score</strong> based on weighted evidence—not a probability of getting hired.
            </p>
          </div>
        </div>

        <div className="card p-6 lg:col-span-8">
          <h2 className="text-base font-bold text-slate-900">
            Configurable Prototype Scoring Breakdown
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Technical Skills 35% · Project Relevance 25% · Experience 20% · Education 10% · Tools 10%
          </p>

          <div className="mt-5 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={breakdownChartData}
                layout="vertical"
                margin={{ top: 0, right: 20, left: 20, bottom: 0 }}
              >
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={130}
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value, _name, item) => [
                    `${value}% (weight: ${item.payload.weight}%)`,
                    'Category Score',
                  ]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={22}>
                  {breakdownChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* B. Skill Match Analysis */}
      <section className="card p-6">
        <h2 className="text-lg font-bold text-slate-900">Skill Match Analysis</h2>
        <p className="mt-1 text-xs text-slate-500">
          Every classification is grounded in visible resume evidence.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {skillTabs.map(({ key, label, count, icon: Icon, badge }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveSkillTab(key)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                activeSkillTab === key
                  ? 'border-brand-blue bg-blue-50 text-brand-blue shadow-sm'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${badge}`}>
                {count}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-4 text-xs text-slate-500">{activeTabMeta?.description}</p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {activeSkillsList.map((skill) => (
            <div
              key={skill.name}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">{skill.name}</h3>
                {skill.confidence !== undefined ? (
                  <span className={`badge ${activeTabMeta.badge}`}>
                    {skill.confidence}% evidence
                  </span>
                ) : (
                  <span className="badge bg-rose-100 text-rose-700">
                    {skill.priority} priority
                  </span>
                )}
              </div>
              {skill.confidence !== undefined && (
                <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className={`h-full rounded-full ${activeTabMeta.barColor}`}
                    style={{ width: `${skill.confidence}%` }}
                  />
                </div>
              )}
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                {skill.evidence}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* C. Experience Relevance */}
      <section className="card p-6">
        <div className="flex items-center gap-2">
          <Briefcase className="h-5 w-5 text-brand-blue" />
          <h2 className="text-lg font-bold text-slate-900">Experience &amp; Project Relevance</h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {analysis.experienceRelevance.map((exp) => (
            <div
              key={exp.title}
              className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="badge bg-slate-100 text-slate-700">{exp.type}</span>
                <span className="font-display text-lg font-extrabold text-brand-blue">
                  {exp.score}%
                </span>
              </div>
              <h3 className="mt-3 text-sm font-bold text-slate-900">{exp.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{exp.analysis}</p>
              <div className="mt-auto pt-4">
                <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
                  <strong className="font-semibold">Communication gap:</strong> {exp.gap}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* D. Job Requirement Comparison Table */}
      <section className="card overflow-hidden">
        <div className="border-b border-slate-200/80 px-6 py-5">
          <h2 className="text-lg font-bold text-slate-900">Job Requirement Comparison</h2>
          <p className="mt-1 text-xs text-slate-500">
            Side-by-side traceability from job requirement to visible resume evidence.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Job Requirement</th>
                <th className="px-6 py-3.5">Resume Evidence</th>
                <th className="px-6 py-3.5">Match Status</th>
                <th className="px-6 py-3.5">Explanation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {analysis.requirementsComparison.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70">
                  <td className="px-6 py-4 align-top">
                    <p className="font-medium text-slate-900">{row.requirement}</p>
                    <span className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {row.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 align-top text-xs leading-relaxed text-slate-600">
                    {row.evidence}
                  </td>
                  <td className="px-6 py-4 align-top whitespace-nowrap">
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="px-6 py-4 align-top text-xs leading-relaxed text-slate-600">
                    {row.explanation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* E. AI Explanation */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          {
            title: 'Why You Are a Good Fit',
            items: analysis.aiExplanation.goodFit,
            accent: 'border-emerald-200 bg-emerald-50/40',
            dot: 'bg-emerald-500',
          },
          {
            title: 'Where You Need Improvement',
            items: analysis.aiExplanation.needsImprovement,
            accent: 'border-rose-200 bg-rose-50/40',
            dot: 'bg-rose-500',
          },
          {
            title: 'Insufficiently Demonstrated Skills',
            items: analysis.aiExplanation.insufficientlyDemonstrated,
            accent: 'border-amber-200 bg-amber-50/40',
            dot: 'bg-amber-500',
          },
          {
            title: 'Relevant but Poorly Communicated',
            items: analysis.aiExplanation.poorlyCommunicated,
            accent: 'border-violet-200 bg-violet-50/40',
            dot: 'bg-violet-500',
          },
        ].map((block) => (
          <div key={block.title} className={`rounded-2xl border p-5 ${block.accent}`}>
            <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Sparkles className="h-4 w-4 text-brand-blue" />
              {block.title}
            </h3>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
              {block.items.map((text, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${block.dot}`} />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
