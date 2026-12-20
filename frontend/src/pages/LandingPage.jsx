import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Compass,
  FileSearch,
  Layers,
  Lightbulb,
  Menu,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wand2,
  X,
  AlertTriangle,
  XCircle,
  Lock,
  Eye,
  GraduationCap,
  Briefcase,
  Code2,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { ScoreRing } from '../components/ScoreRing';
import { FAQ_ITEMS } from '../data/demoData';

const PILLARS = [
  { icon: ShieldCheck, label: 'HITL Skill Verification', accent: 'text-amber-300' },
  { icon: Lightbulb, label: 'Hidden Skill Discovery', accent: 'text-cyan-300' },
  { icon: Lock, label: 'Resume Truth Guard', accent: 'text-emerald-300' },
  { icon: Rocket, label: 'Project Finisher Studio', accent: 'text-violet-300' },
];

const CORE_FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Human-in-the-Loop Verification',
    description:
      'Cross-checks your Skills section against Projects & Experience before scoring—catching AI omissions and unverified claims.',
    tag: 'Signature',
    accent: 'bg-amber-500/15 text-amber-300 ring-amber-400/20',
  },
  {
    icon: Lightbulb,
    title: 'Hidden Skill Discovery',
    description:
      'Surfaces abilities implied by your project work—flagged as AI-inferred until you explicitly confirm, edit, or reject them.',
    tag: 'Core Thesis',
    accent: 'bg-cyan-500/15 text-cyan-300 ring-cyan-400/20',
  },
  {
    icon: Lock,
    title: 'Resume Truth Guard',
    description:
      'Refuses to invent skills, metrics, certifications, or experience. Every rewrite cites verifiable resume evidence.',
    tag: 'Ethical AI',
    accent: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/20',
  },
  {
    icon: Rocket,
    title: 'Project Finisher Studio',
    description:
      'Turns half-built resume projects into portfolio showcases with milestones, folder trees, README templates, and locked bullets.',
    tag: 'New',
    accent: 'bg-violet-500/15 text-violet-300 ring-violet-400/20',
  },
  {
    icon: Layers,
    title: '4-Tier Contextual Matching',
    description:
      'Separates Strong Match, Partial Match, Transferable Skills, and Missing evidence with a weighted 35/25/20/10/10 breakdown.',
    accent: 'bg-blue-500/15 text-blue-300 ring-blue-400/20',
  },
  {
    icon: Compass,
    title: '7 / 15 / 30-Day Roadmap',
    description:
      'Transforms real skill gaps into a prioritized learning plan with official docs and interactive progress tracking.',
    accent: 'bg-indigo-500/15 text-indigo-300 ring-indigo-400/20',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Upload Resume & Job Description',
    description:
      'Drop your PDF or DOCX alongside the role you target. PyMuPDF & python-docx extract structured sections securely.',
  },
  {
    step: '02',
    title: 'HITL Consistency Check',
    description:
      'CareerLens compares Skills vs. Projects/Experience and pauses for review whenever inconsistencies or missing items appear.',
  },
  {
    step: '03',
    title: 'Explainable Match & Hidden Skills',
    description:
      'View your weighted relevance score, 4-tier skill map, and verify AI-inferred skills with verbatim source quotes.',
  },
  {
    step: '04',
    title: 'Improve, Finish & Ship',
    description:
      'Upgrade bullets under Truth Guard, complete paused projects, and check off your 7 / 15 / 30-day learning plan.',
  },
];

const COMPARISON_ROWS = [
  {
    area: 'Unlisted project skills',
    others: 'Marked as "Missing" by keyword count',
    careerlens: 'Hidden Skill Discovery flags as AI-inferred with exact evidence',
  },
  {
    area: 'AI mistakes & omissions',
    others: 'Black-box output treated as final truth',
    careerlens: 'HITL Skill Verification lets you Approve, Edit, or Reject first',
  },
  {
    area: 'Bullet rewrites',
    others: 'Often fabricates % metrics & tools',
    careerlens: 'Resume Truth Guard guarantees zero invented facts',
  },
  {
    area: 'Half-built projects',
    others: 'Simply penalized as weak',
    careerlens: 'Project Finisher Studio helps you finish & lock bullets until done',
  },
  {
    area: 'Match score clarity',
    others: 'Opaque single ATS percentage',
    careerlens: '35/25/20/10/10 breakdown + non-hiring-probability disclaimer',
  },
];

const BENEFITS = [
  {
    icon: GraduationCap,
    title: 'Students & Freshers',
    description:
      'Translate academic projects, labs, and hackathons into clear job-relevant evidence that recruiters immediately understand.',
  },
  {
    icon: Briefcase,
    title: 'Career Switchers',
    description:
      'Uncover transferable skills from prior experience and focus study time strictly on the gaps that matter most.',
  },
  {
    icon: Code2,
    title: 'Technical Job Seekers',
    description:
      'Pinpoint weakly demonstrated tools, API workflows, and evaluation rigor before submitting your application.',
  },
];

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="landing-canvas min-h-screen text-slate-100 selection:bg-brand-cyan/30 selection:text-white">
      {/* Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-navy-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="focus:outline-none">
            <Logo dark />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
            <a href="#home" className="transition-colors hover:text-white">Home</a>
            <a href="#features" className="transition-colors hover:text-white">Features</a>
            <a href="#compare" className="transition-colors hover:text-white">Why Us</a>
            <a href="#how-it-works" className="transition-colors hover:text-white">How It Works</a>
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 transition-colors hover:bg-white/[0.07] hover:text-white"
            >
              Login
            </Link>
            <Link to="/signup" className="btn-primary py-2">
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-xl border border-white/15 bg-white/5 p-2 text-slate-200 md:hidden"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-white/10 bg-navy-900/95 px-4 py-4 backdrop-blur-xl md:hidden">
            <div className="flex flex-col gap-3 text-sm font-medium text-slate-200">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Home</a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Features</a>
              <a href="#compare" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Why Us</a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">How It Works</a>
              <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
                <Link to="/login" className="btn-ghost-dark w-full justify-center">Login</Link>
                <Link to="/signup" className="btn-primary w-full justify-center">Get Started</Link>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden dark-grid-pattern">
        <div className="pointer-events-none absolute inset-0 hero-spotlight" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/30 bg-brand-cyan/10 px-3.5 py-1.5 text-xs font-semibold text-cyan-200 shadow-[0_0_24px_rgba(6,182,212,0.18)]">
              <Sparkles className="h-3.5 w-3.5" />
              TECHSNAP Challenge 06 · AI Resume Intelligence
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
              Your Resume Has Potential.{' '}
              <span className="text-gradient-brand">Let&apos;s Make It Visible.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Go beyond keyword matching. Uncover hidden skills, catch AI mistakes with Human-in-the-Loop verification, finish paused projects, and improve honestly with Resume Truth Guard.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <Link to="/analyze" className="btn-primary px-6 py-3.5 text-sm shadow-glow">
                Analyze My Resume
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/dashboard" className="btn-ghost-dark px-6 py-3.5 text-sm">
                Open Dashboard
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Zero fabricated metrics
              </span>
              <span className="flex items-center gap-1.5">
                <Lock className="h-4 w-4 text-brand-cyan" />
                Private document handling
              </span>
              <span className="flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-violet-400" />
                Explainable 35/25/20/10/10 scoring
              </span>
            </div>
          </div>

          {/* Floating Product Frame Preview */}
          <div className="lg:col-span-6">
            <div className="glass-dark animate-float-slow overflow-hidden">
              {/* Mini Window Chrome */}
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.03] px-5 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                </div>
                <span className="text-[11px] font-medium text-slate-400">
                  careerlens.ai / analysis / preview
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Truth Guard
                </span>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand-cyan">
                      Sample Analysis Preview
                    </p>
                    <p className="mt-0.5 font-display text-base font-bold text-white">
                      Junior Machine Learning Engineer
                    </p>
                  </div>
                  <span className="rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-200">
                    HITL Verified
                  </span>
                </div>

                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
                  <div className="flex flex-col items-center rounded-2xl border border-white/[0.08] bg-navy-800/75 p-4 sm:col-span-5">
                    <ScoreRing score={78} size={136} strokeWidth={11} dark label="Match Score" />
                    <p className="mt-2 text-center text-[10px] leading-snug text-slate-400">
                      Indicative relevance, not hiring probability
                    </p>
                  </div>

                  <div className="space-y-2.5 sm:col-span-7">
                    <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 text-slate-200">
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        Strong
                      </span>
                      <span className="font-semibold text-emerald-300">Python, SQL, Sklearn</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 text-slate-200">
                        <AlertTriangle className="h-4 w-4 text-amber-400" />
                        Partial
                      </span>
                      <span className="font-semibold text-amber-300">FastAPI, Eval Metrics</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-cyan-400/20 bg-cyan-500/[0.07] px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 text-cyan-100">
                        <Sparkles className="h-4 w-4 text-cyan-300" />
                        Hidden Skills
                      </span>
                      <span className="font-semibold text-cyan-300">4 awaiting review</span>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.03] px-3.5 py-2.5 text-xs">
                      <span className="flex items-center gap-2 text-slate-200">
                        <XCircle className="h-4 w-4 text-rose-400" />
                        Gaps
                      </span>
                      <span className="font-semibold text-rose-300">Docker, CI/CD</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-blue-400/20 bg-gradient-to-r from-blue-500/10 to-violet-500/10 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/20 text-cyan-300">
                      <Wand2 className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">AI Recommendation Preview</p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        &ldquo;FastAPI&rdquo; appears in your Projects section but is missing from Skills. Verify it in HITL Review before finalizing your score.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4-Pillar Differentiator Strip */}
        <div className="relative border-t border-white/[0.07] bg-navy-900/50 backdrop-blur-md">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 md:grid-cols-4 lg:px-8">
            {PILLARS.map(({ icon: Icon, label, accent }) => (
              <div key={label} className="flex items-center justify-center gap-2.5 text-xs font-semibold text-slate-200 sm:text-sm">
                <Icon className={`h-4 w-4 shrink-0 ${accent}`} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Statement */}
      <section id="about" className="border-t border-white/[0.07] bg-navy-900/40 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
            The Core Problem
          </p>
          <h2 className="mt-4 font-display text-3xl font-bold leading-snug text-white sm:text-4xl">
            &ldquo;A candidate may already possess the skills required for a role, but their resume may not communicate those abilities effectively.&rdquo;
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
            Traditional keyword matchers reject capable students on technicalities, while generic AI writers hallucinate fake metrics. CareerLens AI solves both honestly.
          </p>
        </div>
      </section>

      {/* Core Features Bento Grid */}
      <section id="features" className="border-t border-white/[0.07] bg-navy-950/65 py-24 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              Platform Capabilities
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Built for honest career intelligence, not gimmicks
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CORE_FEATURES.map(({ icon: Icon, title, description, tag, accent }) => (
              <div
                key={title}
                className="group relative rounded-3xl border border-white/[0.09] bg-gradient-to-b from-navy-900/90 to-navy-900/50 p-7 transition-all duration-300 hover:-translate-y-1 hover:border-blue-400/35 hover:shadow-glow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${accent}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  {tag && (
                    <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      {tag}
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Others Fail vs CareerLens AI */}
      <section id="compare" className="border-t border-white/[0.07] bg-navy-900/45 py-24">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              Why CareerLens AI Stands Out
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Typical resume apps vs. CareerLens AI
            </h2>
          </div>

          <div className="mt-12 overflow-hidden rounded-3xl border border-white/10 bg-navy-950/75 shadow-glass">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-white/10 bg-white/[0.03] text-xs font-bold uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 text-slate-400">Capability</th>
                    <th className="px-6 py-4 text-rose-300">Other Resume Tools</th>
                    <th className="px-6 py-4 text-emerald-300">CareerLens AI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.area} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-6 py-4 font-semibold text-white whitespace-nowrap">
                        {row.area}
                      </td>
                      <td className="px-6 py-4 text-slate-400">
                        <span className="inline-flex items-start gap-2">
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400/80" />
                          <span>{row.others}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-200">
                        <span className="inline-flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          <span>{row.careerlens}</span>
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-white/[0.07] bg-navy-950/65 py-24 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Four clear steps from resume draft to job-ready plan
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-3xl border border-white/[0.09] bg-navy-900/70 p-6 transition-all duration-200 hover:border-cyan-400/35 hover:bg-navy-900"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue/25 to-brand-cyan/20 font-display text-sm font-extrabold text-brand-cyan ring-1 ring-cyan-400/25">
                  {item.step}
                </span>
                <h3 className="mt-5 font-display text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hidden Skill Discovery & Resume Truth Guard */}
      <section className="border-t border-white/[0.07] bg-navy-900/35 py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-cyan-500/[0.07] to-navy-900/90 p-8 shadow-glass">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-200">
              <FileSearch className="h-3.5 w-3.5" />
              Hidden Skill Discovery
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-white">
              Surface strengths buried inside your projects
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Example: <span className="italic text-slate-100">&ldquo;Developed a student placement prediction system using Python and a dataset.&rdquo;</span>
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Python', 'Data Preprocessing', 'Feature Engineering', 'Supervised ML'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200"
                >
                  {tag} · AI-inferred
                </span>
              ))}
            </div>
            <p className="mt-5 text-xs leading-relaxed text-slate-400">
              Inferred skills are never added automatically. Review exact source evidence and choose Confirm, Edit, or Reject.
            </p>
            <Link
              to="/hidden-skills"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-cyan transition-colors hover:text-cyan-200"
            >
              Try Hidden Skill Discovery
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-3xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/[0.07] to-navy-900/90 p-8 shadow-glass">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Resume Truth Guard
            </div>
            <h3 className="mt-4 font-display text-2xl font-bold text-white">
              Strict honesty built into every AI suggestion
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-300">
              {[
                'Never invents experience, certifications, or projects.',
                'Never fabricates performance percentages or metrics.',
                'Links every improvement back to your original resume evidence.',
                'Keeps paused-project bullets locked until milestones are finished.',
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/improve"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300 transition-colors hover:text-emerald-200"
            >
              Open Improvement Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-t border-white/[0.07] bg-navy-950/65 py-20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">
              Who It Helps
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white sm:text-4xl">
              Designed for every stage of your job search
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {BENEFITS.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-3xl border border-white/[0.08] bg-navy-900/70 p-7 transition-colors hover:border-violet-400/30"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300 ring-1 ring-violet-400/20">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-white/[0.07] bg-navy-900/35 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-cyan">FAQ</p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white">
              Frequently asked questions
            </h2>
          </div>

          <div className="mt-10 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.question}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    isOpen
                      ? 'border-blue-400/35 bg-navy-900'
                      : 'border-white/[0.09] bg-navy-900/60 hover:border-white/20'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left text-sm font-semibold text-white"
                    aria-expanded={isOpen}
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-brand-cyan' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-white/[0.07] px-6 py-4 text-sm leading-relaxed text-slate-300">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="border-t border-white/[0.07] bg-navy-950 py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-blue-400/25 bg-gradient-to-r from-navy-900 via-navy-800 to-navy-900 p-8 text-center shadow-glass sm:p-12 lg:flex lg:items-center lg:justify-between lg:text-left">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-blue/20 blur-3xl" />
            <div className="relative">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Ready to see what your resume is really saying?
              </h2>
              <p className="mt-2 text-sm text-slate-300">
                Upload a PDF/DOCX or explore the full interactive workspace in seconds.
              </p>
            </div>
            <div className="relative mt-6 flex shrink-0 flex-wrap items-center justify-center gap-3 lg:mt-0">
              <Link to="/dashboard" className="btn-ghost-dark">
                Open Dashboard
              </Link>
              <Link to="/analyze" className="btn-primary shadow-glow">
                Analyze My Resume
                <TrendingUp className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/[0.07] bg-navy-950 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div>
            <Logo dark size="sm" />
            <p className="mt-2 text-xs text-slate-400">
              Understand Your Skills. Discover Your Gaps. Become Job-Ready.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs font-medium text-slate-400">
            <Link to="/dashboard" className="transition-colors hover:text-white">Dashboard</Link>
            <Link to="/analyze" className="transition-colors hover:text-white">New Analysis</Link>
            <Link to="/skill-verification" className="transition-colors hover:text-white">HITL Verify</Link>
            <Link to="/project-finisher" className="transition-colors hover:text-white">Project Finisher</Link>
            <span className="text-slate-600">TECHSNAP Challenge 06</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
