import { useState } from 'react';
import {
  Rocket,
  Sparkles,
  CheckCircle2,
  Circle,
  Lock,
  Unlock,
  Copy,
  Check,
  FolderTree,
  FileText,
  ShieldCheck,
  Trash2,
  Loader2,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { careerLensApi, adaptProjectBlueprint } from '../services/api';
import { ConfirmDialog } from '../components/ConfirmDialog';

const PHASES = ['Finish Core', 'Make It Reliable', 'Package & Showcase'];

const SAMPLE_PROJECT = {
  title: 'Campus Smart Attendance Tracker',
  description:
    'Started building a web app to record student attendance with Python and SQLite. Created basic login and table schema, but no API validation, reports, tests, or deployment.',
  whereStopped: 'Stopped halfway after building basic CRUD routes — no frontend dashboard, no pytest tests, and no README.',
  techStack: 'Python, FastAPI, SQL, React',
  targetRole: 'Backend Python Developer',
};

export function ProjectFinisherPage() {
  const {
    projectBlueprints,
    addProjectBlueprint,
    toggleProjectMilestone,
    deleteProjectBlueprint,
    backendStatus,
    addToast,
  } = useApp();

  const [selectedId, setSelectedId] = useState(projectBlueprints[0]?.id || null);
  const [showForm, setShowForm] = useState(projectBlueprints.length === 0);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [whereStopped, setWhereStopped] = useState('');
  const [techStack, setTechStack] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const [copiedKey, setCopiedKey] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const activeBlueprint =
    projectBlueprints.find((p) => p.id === selectedId) || projectBlueprints[0] || null;

  const copyText = async (text, key, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      addToast(`${label} copied to clipboard.`, 'success');
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      addToast('Unable to copy automatically — please select and copy manually.', 'error');
    }
  };

  const handleLoadSample = () => {
    setTitle(SAMPLE_PROJECT.title);
    setDescription(SAMPLE_PROJECT.description);
    setWhereStopped(SAMPLE_PROJECT.whereStopped);
    setTechStack(SAMPLE_PROJECT.techStack);
    setTargetRole(SAMPLE_PROJECT.targetRole);
    setError('');
  };

  const buildLocalFallback = () => {
    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'project';
    const stackList = techStack
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      id: `proj-${Date.now()}`,
      projectTitle: title.trim(),
      currentStage: 'In Progress / Partially Built',
      estimatedCompletionPct: 40,
      missingPillars: [
        'Automated Testing',
        'Live Demo & Reproducibility',
        'Portfolio README & Architecture',
      ],
      milestones: [
        {
          id: `pm-1-${Date.now()}`,
          phase: 'Finish Core',
          title: 'Modularize core code and validate inputs',
          description: `Separate core logic for "${title.trim()}" into clean modules with clear error handling.`,
          deliverable: 'Clean src/ folder + pinned dependencies',
          estimatedHours: '3 hrs',
          priority: 'High',
          completed: false,
        },
        {
          id: `pm-2-${Date.now()}`,
          phase: 'Finish Core',
          title: 'Finish the primary end-to-end user demo flow',
          description: `Close the gap where you paused: ${whereStopped.trim() || 'complete main feature path with validation states.'}`,
          deliverable: 'Working end-to-end demo',
          estimatedHours: '4 hrs',
          priority: 'High',
          completed: false,
        },
        {
          id: `pm-3-${Date.now()}`,
          phase: 'Make It Reliable',
          title: 'Add automated unit/integration tests',
          description: 'Write tests covering valid inputs, edge cases, and error paths.',
          deliverable: 'Passing tests/ suite',
          estimatedHours: '2–3 hrs',
          priority: 'High',
          completed: false,
        },
        {
          id: `pm-4-${Date.now()}`,
          phase: 'Package & Showcase',
          title: 'Deploy a live preview & publish GitHub README',
          description: 'Add architecture notes, setup commands, screenshots, and real measured results.',
          deliverable: 'Live URL (or demo GIF) + README.md',
          estimatedHours: '3 hrs',
          priority: 'Medium',
          completed: false,
        },
      ],
      folderStructure: `${slug}/\n├── src/\n├── tests/\n├── docs/\n├── .env.example\n└── README.md`,
      readmeTemplate: `# ${title.trim()}\n\n## What I Built\n${description.trim()}\n\n## Tech Stack\n- ${stackList.join(', ') || 'Add your stack'}\n\n## Verified Results\n- Tests passing: [fill in real count]\n- Key outcome: [fill in real measured result]\n- Live demo: [add URL]`,
      showcaseBullets: [
        {
          bulletTemplate: `Completed ${title.trim()} using ${stackList.join(', ') || 'your verified stack'}, refactoring core workflows into modular code with input validation.`,
          unlockRequirement: 'Complete "Finish Core" milestones.',
          truthGuardNote: 'Only add once actually finished and pushed to your repo.',
        },
        {
          bulletTemplate: `Added [X] automated tests and published reproducible setup docs with a [live demo / walkthrough GIF] for ${title.trim()}.`,
          unlockRequirement: 'Complete remaining reliability & showcase milestones.',
          truthGuardNote: 'Replace [X] with real passing test counts only.',
        },
      ],
      analysisMode: 'demo_heuristic',
      modeNotice: 'Generated offline in Demo Mode. Start FastAPI backend for full AI-tailored project blueprints.',
    };
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 2) {
      setError('Please enter your project title.');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please briefly describe what you already built (at least 15 characters).');
      return;
    }

    setIsGenerating(true);
    try {
      let blueprint;
      if (backendStatus.connected) {
        const res = await careerLensApi.completeProject({
          project_title: title.trim(),
          current_description: description.trim(),
          where_stopped: whereStopped.trim(),
          target_role: targetRole.trim(),
          tech_stack: techStack
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        });
        blueprint = adaptProjectBlueprint(res);
      } else {
        blueprint = buildLocalFallback();
      }
      addProjectBlueprint(blueprint);
      setSelectedId(blueprint.id);
      setShowForm(false);
      setTitle('');
      setDescription('');
      setWhereStopped('');
      setTechStack('');
      setTargetRole('');
    } catch (err) {
      setError(err?.message || 'Failed to generate completion blueprint.');
    } finally {
      setIsGenerating(false);
    }
  };

  const completedCount = activeBlueprint
    ? activeBlueprint.milestones.filter((m) => m.completed).length
    : 0;
  const totalCount = activeBlueprint?.milestones.length || 0;
  const progressPct = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
  const allMilestonesDone = totalCount > 0 && completedCount === totalCount;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-violet">
            Project Finisher Studio
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Turn Paused Projects Into Portfolio Showcases
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Finish half-built resume projects with step-by-step milestones, repo templates, and Truth Guard-locked showcase bullets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="btn-primary shrink-0"
        >
          <Plus className="h-4 w-4" />
          {showForm ? 'Hide Form' : 'Finish Another Project'}
        </button>
      </div>

      {/* Truth Guard Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <p className="leading-relaxed">
          <strong>Truth Guard Rule:</strong> CareerLens AI never fakes an unfinished project on your resume. Complete each milestone genuinely, replace any <code className="rounded bg-white px-1 py-0.5">[placeholder]</code> with your real measured result, and <strong>only then</strong> unlock the showcase bullet points below.
        </p>
      </div>

      {/* New Project Form */}
      {showForm && (
        <form onSubmit={handleGenerate} className="card space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Describe Your Paused / Incomplete Project
              </h2>
              <p className="text-xs text-slate-500">
                Tell us what you built and where you stopped — we’ll generate a clear plan to finish it.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-brand-blue hover:bg-blue-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load sample paused project
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Project Title <span className="text-rose-500">*</span>
              </label>
              <input
                id="pf-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., E-Commerce Price Tracker"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="pf-role" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Target Role <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                id="pf-role"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Junior ML Engineer"
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label htmlFor="pf-desc" className="mb-1.5 block text-xs font-semibold text-slate-700">
              What You Built So Far <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="pf-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly explain what already works (e.g., dataset cleaning in notebook, login page, basic REST routes)..."
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pf-stop" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Where Did You Stop?
              </label>
              <input
                id="pf-stop"
                type="text"
                value={whereStopped}
                onChange={(e) => setWhereStopped(e.target.value)}
                placeholder="e.g., No API, no tests, never deployed"
                className="input-field"
              />
            </div>
            <div>
              <label htmlFor="pf-stack" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Tech Stack <span className="font-normal text-slate-400">(comma-separated)</span>
              </label>
              <input
                id="pf-stack"
                type="text"
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="e.g., Python, FastAPI, React, PostgreSQL"
                className="input-field"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button type="submit" disabled={isGenerating} className="btn-primary">
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Building completion blueprint...
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" />
                  Generate Completion Blueprint
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Project Switcher Tabs */}
      {projectBlueprints.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {projectBlueprints.map((proj) => {
            const done = proj.milestones.filter((m) => m.completed).length;
            const total = proj.milestones.length;
            const isSelected = activeBlueprint?.id === proj.id;
            return (
              <button
                key={proj.id}
                type="button"
                onClick={() => setSelectedId(proj.id)}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'border-brand-blue bg-blue-50 text-brand-blue'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Rocket className="h-3.5 w-3.5" />
                <span>{proj.projectTitle}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700">
                  {done}/{total}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Blueprint View */}
      {activeBlueprint ? (
        <div className="space-y-6">
          {/* Progress Overview Card */}
          <div className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge bg-violet-50 text-violet-700 ring-1 ring-violet-200">
                    {activeBlueprint.currentStage}
                  </span>
                  <span className="badge bg-slate-100 text-slate-600">
                    {activeBlueprint.analysisMode === 'gemini_ai'
                      ? 'Gemini AI Blueprint'
                      : 'Structured Blueprint'}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-xl font-bold text-slate-900">
                  {activeBlueprint.projectTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Starting baseline: ~{activeBlueprint.estimatedCompletionPct}% complete · Milestone progress: <strong>{completedCount}/{totalCount}</strong> ({progressPct}%)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteTarget(activeBlueprint)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  allMilestonesDone ? 'bg-emerald-500' : 'bg-brand-violet'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {activeBlueprint.missingPillars.length > 0 && (
              <div className="mt-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Missing Showcase Pillars
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {activeBlueprint.missingPillars.map((pillar) => (
                    <span
                      key={pillar}
                      className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-200"
                    >
                      {pillar}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Milestones grouped by Phase */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {PHASES.map((phase) => {
              const items = activeBlueprint.milestones.filter((m) => m.phase === phase);
              if (!items.length) return null;
              return (
                <div key={phase} className="card flex flex-col p-5">
                  <h3 className="text-sm font-bold text-slate-900">{phase}</h3>
                  <div className="mt-4 space-y-3">
                    {items.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleProjectMilestone(activeBlueprint.id, m.id)}
                        className={`w-full rounded-xl border p-3.5 text-left transition-colors ${
                          m.completed
                            ? 'border-emerald-200 bg-emerald-50/50'
                            : 'border-slate-200 bg-slate-50/60 hover:border-brand-blue hover:bg-blue-50/30'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          {m.completed ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-xs font-bold ${
                                m.completed ? 'text-emerald-900 line-through' : 'text-slate-900'
                              }`}
                            >
                              {m.title}
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                              {m.description}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                              <span className="rounded bg-white px-1.5 py-0.5 font-medium text-slate-700 ring-1 ring-slate-200">
                                {m.estimatedHours}
                              </span>
                              <span className="truncate">{m.deliverable}</span>
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Starter Folder Structure & README Template */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <FolderTree className="h-4 w-4 text-brand-blue" />
                  Portfolio Folder Structure
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    copyText(activeBlueprint.folderStructure, 'folder', 'Folder structure')
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copiedKey === 'folder' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === 'folder' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="mt-3 overflow-x-auto rounded-xl bg-navy-900 p-4 text-xs leading-relaxed text-slate-100">
                {activeBlueprint.folderStructure}
              </pre>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <FileText className="h-4 w-4 text-brand-violet" />
                  GitHub README Template
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    copyText(activeBlueprint.readmeTemplate, 'readme', 'README template')
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  {copiedKey === 'readme' ? (
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === 'readme' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-800">
                {activeBlueprint.readmeTemplate}
              </pre>
            </div>
          </div>

          {/* Truth Guard-Locked Resume Showcase Bullets */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {allMilestonesDone ? (
                  <Unlock className="h-5 w-5 text-emerald-600" />
                ) : (
                  <Lock className="h-5 w-5 text-amber-600" />
                )}
                <h3 className="text-base font-bold text-slate-900">
                  Resume Showcase Bullets ({allMilestonesDone ? 'Unlocked' : 'Locked by Truth Guard'})
                </h3>
              </div>
              <span
                className={`badge ${
                  allMilestonesDone
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                    : 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                }`}
              >
                {allMilestonesDone
                  ? 'All milestones verified — replace placeholders with real metrics'
                  : `Complete all ${totalCount} milestones to unlock`}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {activeBlueprint.showcaseBullets.map((item, idx) => (
                <div
                  key={idx}
                  className={`rounded-xl border p-4 ${
                    allMilestonesDone
                      ? 'border-emerald-200 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/80'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <p
                      className={`flex-1 text-sm leading-relaxed ${
                        allMilestonesDone ? 'text-slate-900' : 'text-slate-500'
                      }`}
                    >
                      {item.bulletTemplate}
                    </p>
                    <button
                      type="button"
                      disabled={!allMilestonesDone}
                      onClick={() =>
                        copyText(item.bulletTemplate, `bullet-${idx}`, 'Resume bullet')
                      }
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {copiedKey === `bullet-${idx}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : allMilestonesDone ? (
                        <Copy className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === `bullet-${idx}`
                        ? 'Copied'
                        : allMilestonesDone
                        ? 'Copy'
                        : 'Locked'}
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    <strong>Unlock:</strong> {item.unlockRequirement} ·{' '}
                    <span className="text-amber-800">{item.truthGuardNote}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete project blueprint?"
        description={`Remove "${deleteTarget?.projectTitle}" and its milestone progress?`}
        confirmLabel="Delete Blueprint"
        onConfirm={() => {
          if (deleteTarget) {
            deleteProjectBlueprint(deleteTarget.id);
            setSelectedId(null);
          }
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
