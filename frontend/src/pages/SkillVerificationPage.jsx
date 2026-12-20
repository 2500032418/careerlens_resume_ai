import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  AlertTriangle,
  Check,
  X,
  Edit3,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Layers,
  Info,
  FileWarning,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  careerLensApi,
  adaptSkillVerification,
  adaptMatchResponse,
  adaptHiddenSkills,
  adaptImprovements,
  adaptRoadmap,
} from '../services/api';

const ISSUE_META = {
  unlisted_in_skills: {
    label: 'Missing from Skills Section',
    color: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
    icon: AlertTriangle,
    hint: 'Found in Projects/Experience, not listed in Skills',
  },
  unverified_in_experience: {
    label: 'No Project Evidence Found',
    color: 'bg-violet-50 text-violet-800 ring-1 ring-violet-200',
    icon: FileWarning,
    hint: 'Listed in Skills section, missing applied proof',
  },
  ai_inferred: {
    label: 'AI-Inferred Hidden Skill',
    color: 'bg-cyan-50 text-cyan-800 ring-1 ring-cyan-200',
    icon: Sparkles,
    hint: 'Indirectly demonstrated in project wording',
  },
  jd_gap_check: {
    label: 'Required by Job (Flagged Missing)',
    color: 'bg-rose-50 text-rose-800 ring-1 ring-rose-200',
    icon: AlertCircle,
    hint: 'Check if AI missed your real experience here',
  },
};

const SAMPLE_VERIFICATION_SESSION = {
  verificationId: 'demo-ver-01',
  resumeId: null,
  resumeName: 'Ananya_Sharma_ML_Resume_2026.pdf',
  needsVerification: true,
  summary:
    'Sample Human-in-the-Loop check: detected 4 inconsistencies or reviewable skills between the Skills section, Projects/Experience, and Job Description.',
  listedSkills: ['Python', 'SQL', 'Git', 'Machine Learning', 'Kubernetes'],
  evidencedSkills: ['Python', 'SQL', 'FastAPI', 'PostgreSQL', 'Scikit-learn'],
  consistentSkills: ['Python', 'SQL'],
  sectionWarnings: [],
  pendingJobContext: {
    jobTitle: 'Junior Machine Learning Engineer',
    company: 'NovaMetric Labs',
    jobDescription:
      'Required: Python, SQL, Scikit-learn, FastAPI, Docker, Git. Preferred: MLflow, AWS.',
    resumeName: 'Ananya_Sharma_ML_Resume_2026.pdf',
    resumeSize: '248 KB',
    isDemo: true,
  },
  items: [
    {
      id: 'demo-sv-1',
      skill: 'FastAPI',
      issueType: 'unlisted_in_skills',
      severity: 'High',
      inSkillsSection: false,
      inProjectsOrExperience: true,
      sourceSection: 'Projects',
      evidence: '"Built FastAPI backend routes connecting PostgreSQL queries to React charts."',
      aiRecommendation:
        "'FastAPI' appears in your Projects section, but is missing from your Skills section.",
      suggestedAction: 'Approve to include as a verified skill in your final analysis.',
      status: 'pending',
      editedSkill: '',
      userNote: '',
    },
    {
      id: 'demo-sv-2',
      skill: 'Kubernetes',
      issueType: 'unverified_in_experience',
      severity: 'Medium',
      inSkillsSection: true,
      inProjectsOrExperience: false,
      sourceSection: 'Skills Section',
      evidence: '"Skills: Python, SQL, Git, Machine Learning, Kubernetes"',
      aiRecommendation:
        "'Kubernetes' is listed in your Skills section, but no supporting project or work experience was found.",
      suggestedAction: 'Edit with factual evidence, Approve if accurate, or Reject if outdated.',
      status: 'pending',
      editedSkill: '',
      userNote: '',
    },
    {
      id: 'demo-sv-3',
      skill: 'Data Cleaning & Preprocessing',
      issueType: 'ai_inferred',
      severity: 'Medium',
      inSkillsSection: false,
      inProjectsOrExperience: true,
      sourceSection: 'Projects / Experience Context',
      evidence: '"Prepared historical college dataset before training scikit-learn classifiers."',
      aiRecommendation:
        "AI inferred 'Data Cleaning & Preprocessing' from your project wording.",
      suggestedAction: 'Confirm only if you genuinely performed this work; otherwise Reject.',
      status: 'pending',
      editedSkill: '',
      userNote: '',
    },
    {
      id: 'demo-sv-4',
      skill: 'Docker',
      issueType: 'jd_gap_check',
      severity: 'High',
      inSkillsSection: false,
      inProjectsOrExperience: false,
      sourceSection: 'Job Requirement Cross-Check',
      evidence: "Required by 'Junior Machine Learning Engineer', not detected in uploaded resume.",
      aiRecommendation:
        "AI flagged 'Docker' as missing. If you actually have hands-on experience (AI missed it or you forgot to list it), choose Edit/Approve and provide real evidence.",
      suggestedAction: 'Reject to confirm truly missing, or Edit with factual evidence if you have it.',
      status: 'pending',
      editedSkill: '',
      userNote: '',
    },
  ],
  analysisMode: 'demo_heuristic',
  modeNotice: 'Sample Demo Mode verification session (pre-loaded for HITL walkthrough).',
};

export function SkillVerificationPage() {
  const { verificationId } = useParams();
  const navigate = useNavigate();
  const {
    pendingVerification,
    setPendingVerification,
    updateVerificationItem,
    clearPendingVerification,
    saveLiveAnalysis,
    createDemoAnalysis,
    backendStatus,
    addToast,
  } = useApp();

  const [loadingSession, setLoadingSession] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStep, setSubmitStep] = useState('');

  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [skillDraft, setSkillDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [skipDialogOpen, setSkipDialogOpen] = useState(false);

  // If user refreshes or opens /skill-verification/:id directly, fetch from backend if missing locally
  useEffect(() => {
    if (
      verificationId &&
      backendStatus.connected &&
      pendingVerification?.verificationId !== verificationId
    ) {
      setLoadingSession(true);
      setLoadError('');
      careerLensApi
        .getSkillVerification(verificationId)
        .then((data) => {
          const adapted = adaptSkillVerification(data);
          setPendingVerification({
            ...adapted,
            pendingJobContext: pendingVerification?.pendingJobContext || null,
          });
        })
        .catch((err) => {
          setLoadError(
            err?.message ||
              'Could not load this verification session. Start a new resume analysis to re-run HITL checks.'
          );
        })
        .finally(() => setLoadingSession(false));
    }
  }, [verificationId, backendStatus.connected, pendingVerification?.verificationId]);

  const items = pendingVerification?.items || [];

  const counts = useMemo(
    () => ({
      total: items.length,
      pending: items.filter((i) => i.status === 'pending').length,
      approved: items.filter((i) => i.status === 'approved').length,
      edited: items.filter((i) => i.status === 'edited').length,
      rejected: items.filter((i) => i.status === 'rejected').length,
    }),
    [items]
  );

  const reviewedCount = counts.approved + counts.edited + counts.rejected;
  const progressPct = counts.total ? Math.round((reviewedCount / counts.total) * 100) : 100;

  const filteredItems = items.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'pending' || filter === 'approved' || filter === 'edited' || filter === 'rejected') {
      return item.status === filter;
    }
    return item.issueType === filter;
  });

  const handleAction = (item, status) => {
    updateVerificationItem(item.id, { status });
    if (backendStatus.connected && pendingVerification && !pendingVerification.verificationId.startsWith('demo-')) {
      careerLensApi
        .confirmFeedback({
          item_type: 'skill_verification',
          item_id: item.id,
          action: status === 'approved' ? 'approve' : status,
          user_note: item.userNote || '',
          edited_text: item.editedSkill || item.skill,
        })
        .catch(() => {
          // Non-fatal: final confirm endpoint persists all decisions together
        });
    }
  };

  const beginEdit = (item) => {
    setEditingId(item.id);
    setSkillDraft(item.editedSkill || item.skill);
    setNoteDraft(item.userNote || '');
  };

  const saveEdit = (item) => {
    const cleanedSkill = skillDraft.trim() || item.skill;
    const cleanedNote = noteDraft.trim();
    updateVerificationItem(item.id, {
      status: 'edited',
      editedSkill: cleanedSkill,
      userNote: cleanedNote,
    });
    setEditingId(null);
    setSkillDraft('');
    setNoteDraft('');
    addToast(`Updated & verified "${cleanedSkill}".`, 'success');
  };

  const runFinalAnalysis = async () => {
    if (!pendingVerification) return;
    setSubmitError('');
    setSkipDialogOpen(false);
    setIsSubmitting(true);

    const decisions = items.map((item) => ({
      item_id: item.id,
      status: item.status,
      edited_skill: item.editedSkill || '',
      user_note: item.userNote || '',
    }));

    const localContext = {
      verificationId: pendingVerification.verificationId,
      approvedSkills: items
        .filter((i) => i.status === 'approved' || i.status === 'edited')
        .map((i) => (i.editedSkill || i.skill).trim()),
      rejectedSkills: items
        .filter((i) => i.status === 'rejected')
        .map((i) => (i.editedSkill || i.skill).trim()),
      humanNotes: items.reduce((acc, i) => {
        if ((i.status === 'approved' || i.status === 'edited') && i.userNote?.trim()) {
          acc[(i.editedSkill || i.skill).trim()] = i.userNote.trim();
        }
        return acc;
      }, {}),
    };

    const jobCtx = pendingVerification.pendingJobContext;

    try {
      let verifiedContext = {
        verification_id: localContext.verificationId,
        approved_skills: localContext.approvedSkills,
        rejected_skills: localContext.rejectedSkills,
        human_notes: localContext.humanNotes,
      };

      const isLiveBackendSession =
        backendStatus.connected &&
        pendingVerification.resumeId &&
        !pendingVerification.verificationId.startsWith('demo-') &&
        jobCtx &&
        !jobCtx.isDemo;

      if (isLiveBackendSession) {
        setSubmitStep('Saving your human verification decisions...');
        const confirmRes = await careerLensApi.confirmSkillVerification({
          verification_id: pendingVerification.verificationId,
          decisions,
        });
        verifiedContext = confirmRes.verified_skills_context;

        setSubmitStep('Running final resume analysis with verified skills...');
        const matchData = await careerLensApi.analyzeMatch({
          resume_id: pendingVerification.resumeId,
          job_title: jobCtx.jobTitle,
          company: jobCtx.company || '',
          job_description: jobCtx.jobDescription,
          verified_skills_context: verifiedContext,
        });

        setSubmitStep('Updating Truth Guard suggestions & roadmap...');
        const [improveRes, roadmapRes] = await Promise.all([
          careerLensApi
            .improveResume({
              resume_id: pendingVerification.resumeId,
              target_role: jobCtx.jobTitle,
              target_skills: [
                ...(matchData.skills?.strong || []).map((s) => s.name),
                ...(matchData.skills?.partial || []).map((s) => s.name),
              ],
            })
            .catch(() => null),
          careerLensApi
            .generateRoadmap({ match_id: matchData.id })
            .catch(() => null),
        ]);

        const adapted = adaptMatchResponse(matchData);
        saveLiveAnalysis({
          analysis: adapted,
          newHiddenSkills: adaptHiddenSkills(matchData.hidden_skills),
          newImprovements: improveRes ? adaptImprovements(improveRes.suggestions) : [],
          newRoadmap: roadmapRes ? adaptRoadmap(roadmapRes.tasks) : [],
        });
        clearPendingVerification();
        setIsSubmitting(false);
        navigate(`/analysis/${adapted.id}`);
        return;
      }

      // Demo Mode fallback or verification session without job context
      setSubmitStep('Applying human-verified skills to final report (Demo Mode)...');
      const result = createDemoAnalysis({
        jobTitle: jobCtx?.jobTitle || 'Target Role',
        company: jobCtx?.company || 'Target Company',
        jobDescription:
          jobCtx?.jobDescription || 'Required: Python, SQL, FastAPI, Scikit-learn, Docker, Git.',
        resumeName: pendingVerification.resumeName,
        resumeSize: jobCtx?.resumeSize || 'Uploaded file',
        hitlContext: localContext,
      });
      clearPendingVerification();
      setIsSubmitting(false);
      navigate(`/analysis/${result.id}`);
    } catch (err) {
      setIsSubmitting(false);
      setSubmitError(
        err?.message ||
          'Failed to save verification or run final analysis. Please verify the backend is running and retry.'
      );
    }
  };

  const handleProceedClick = () => {
    if (counts.pending > 0) {
      setSkipDialogOpen(true);
    } else {
      runFinalAnalysis();
    }
  };

  if (loadingSession) {
    return (
      <div className="card flex flex-col items-center justify-center p-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-blue" />
        <p className="mt-3 text-sm font-semibold text-slate-800">
          Loading HITL skill verification session...
        </p>
      </div>
    );
  }

  if (!pendingVerification) {
    return (
      <div className="space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Human-in-the-Loop (HITL) Verification
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Skill Consistency Verification
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review discrepancies between your Skills section, Projects/Experience, and job requirements before final AI analysis.
          </p>
        </div>

        {loadError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{loadError}</span>
          </div>
        )}

        <div className="card p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-slate-900">
            No Pending Skill Verification
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500">
            Whenever you start a new resume analysis and inconsistencies or missing skills are detected between your Skills section and Projects/Experience, you’ll be automatically redirected here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/analyze" className="btn-primary">
              Start New Analysis
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => {
                setPendingVerification(SAMPLE_VERIFICATION_SESSION);
                addToast('Loaded sample HITL verification session for preview.', 'info');
              }}
              className="btn-secondary"
            >
              <Sparkles className="h-4 w-4 text-brand-violet" />
              Try Sample Verification
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to New Analysis
          </Link>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-amber-600">
            Human-in-the-Loop (HITL) Verification Required
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Verify Detected Skill Inconsistencies
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Source: <strong>{pendingVerification.resumeName}</strong>
            {pendingVerification.pendingJobContext?.jobTitle
              ? ` · Target: ${pendingVerification.pendingJobContext.jobTitle}`
              : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={handleProceedClick}
          disabled={isSubmitting}
          className="btn-primary shrink-0"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {submitStep || 'Running analysis...'}
            </>
          ) : (
            <>
              Save &amp; Run Final Analysis
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      {/* Summary Alert */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="space-y-1">
          <p className="font-bold">AI paused before final scoring to let you verify mistakes or omissions</p>
          <p className="leading-relaxed">{pendingVerification.summary}</p>
        </div>
      </div>

      {/* Section warnings */}
      {pendingVerification.sectionWarnings?.length > 0 && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 text-xs text-blue-950">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-blue" />
            <ul className="space-y-1">
              {pendingVerification.sectionWarnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Side-by-side Section Comparison */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="card p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Layers className="h-4 w-4 text-brand-blue" />
            Skills Section ({pendingVerification.listedSkills.length})
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {pendingVerification.listedSkills.length > 0 ? (
              pendingVerification.listedSkills.map((s) => (
                <span key={s} className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800">
                  {s}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">No explicit skills list detected</span>
            )}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-brand-violet" />
            Projects &amp; Experience ({pendingVerification.evidencedSkills.length})
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {pendingVerification.evidencedSkills.length > 0 ? (
              pendingVerification.evidencedSkills.map((s) => (
                <span key={s} className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-800">
                  {s}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">No applied skill mentions detected</span>
            )}
          </div>
        </div>

        <div className="card p-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Consistently Matched ({pendingVerification.consistentSkills.length})
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {pendingVerification.consistentSkills.length > 0 ? (
              pendingVerification.consistentSkills.map((s) => (
                <span key={s} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                  {s}
                </span>
              ))
            ) : (
              <span className="text-xs text-slate-400">None matched in both sections</span>
            )}
          </div>
        </div>
      </div>

      {/* Review Progress Bar */}
      <div className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-900">
            Review Progress: {reviewedCount} of {counts.total} reviewed ({progressPct}%)
          </span>
          <div className="flex flex-wrap gap-2">
            <span className="badge bg-amber-50 text-amber-800">{counts.pending} Pending</span>
            <span className="badge bg-emerald-50 text-emerald-700">{counts.approved} Approved</span>
            <span className="badge bg-blue-50 text-blue-700">{counts.edited} Edited</span>
            <span className="badge bg-rose-50 text-rose-700">{counts.rejected} Rejected</span>
          </div>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-brand-blue transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All (${counts.total})` },
          { key: 'pending', label: `Pending (${counts.pending})` },
          { key: 'approved', label: `Approved (${counts.approved})` },
          { key: 'edited', label: `Edited (${counts.edited})` },
          { key: 'rejected', label: `Rejected (${counts.rejected})` },
          { key: 'unlisted_in_skills', label: 'Missing from Skills' },
          { key: 'unverified_in_experience', label: 'No Project Proof' },
          { key: 'jd_gap_check', label: 'JD Gap Checks' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filter === tab.key
                ? 'border-brand-blue bg-blue-50 text-brand-blue'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {submitError && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Verification Cards */}
      {filteredItems.length === 0 ? (
        <div className="card p-8 text-center text-xs text-slate-500">
          No verification items match this filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredItems.map((item) => {
            const meta = ISSUE_META[item.issueType] || ISSUE_META.ai_inferred;
            const IssueIcon = meta.icon;
            const isEditing = editingId === item.id;
            const displaySkill = item.editedSkill || item.skill;
            const badgeStatus =
              item.status === 'approved'
                ? 'Accepted'
                : item.status === 'edited'
                ? 'Edited'
                : item.status === 'rejected'
                ? 'Rejected'
                : 'Pending';

            return (
              <div
                key={item.id}
                className={`card flex flex-col p-6 ${item.status === 'rejected' ? 'opacity-75' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className={`badge ${meta.color}`}>
                      <IssueIcon className="h-3.5 w-3.5" />
                      {meta.label}
                    </span>
                    <h2 className="mt-2.5 text-lg font-bold text-slate-900">
                      {displaySkill}
                      {item.editedSkill && item.editedSkill !== item.skill && (
                        <span className="ml-2 text-xs font-normal text-slate-400 line-through">
                          {item.skill}
                        </span>
                      )}
                    </h2>
                    <p className="text-xs text-slate-500">Source: {item.sourceSection}</p>
                  </div>
                  <StatusBadge
                    status={badgeStatus}
                    label={
                      item.status === 'approved'
                        ? 'Approved'
                        : item.status === 'edited'
                        ? 'Edited & Approved'
                        : item.status === 'rejected'
                        ? 'Rejected'
                        : 'Awaiting Review'
                    }
                  />
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Evidence Detected
                  </p>
                  <p className="mt-1 italic leading-relaxed">{item.evidence}</p>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  <strong className="text-slate-800">AI Recommendation:</strong>{' '}
                  {item.aiRecommendation}
                </p>
                <p className="mt-1.5 text-[11px] text-slate-500">{item.suggestedAction}</p>

                {item.userNote && !isEditing && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                    <strong>Your factual note:</strong> {item.userNote}
                  </div>
                )}

                {isEditing ? (
                  <div className="mt-4 space-y-2.5 rounded-xl border border-blue-200 bg-blue-50/40 p-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Skill Name (edit if AI mislabeled it)
                      </label>
                      <input
                        type="text"
                        value={skillDraft}
                        onChange={(e) => setSkillDraft(e.target.value)}
                        className="input-field py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Factual Evidence / Context (Truth Guard)
                      </label>
                      <textarea
                        rows={2}
                        value={noteDraft}
                        onChange={(e) => setNoteDraft(e.target.value)}
                        placeholder="e.g., Containerized my FastAPI app with Docker in college lab (github.com/...)"
                        className="input-field text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(item)}
                        className="btn-primary py-1.5 text-xs"
                      >
                        Save &amp; Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="btn-secondary py-1.5 text-xs"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-auto flex flex-wrap gap-2 pt-5">
                    <button
                      type="button"
                      onClick={() => handleAction(item, 'approved')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => beginEdit(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAction(item, 'rejected')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Sticky CTA */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <p className="text-xs text-slate-600">
          {counts.pending > 0
            ? `${counts.pending} item(s) still awaiting your review. Approving/rejecting ensures the final score reflects your verified abilities.`
            : 'All items reviewed! Run the final analysis with your human-verified skills.'}
        </p>
        <button
          type="button"
          onClick={handleProceedClick}
          disabled={isSubmitting}
          className="btn-primary"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              Save &amp; Run Final Analysis
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>

      <ConfirmDialog
        open={skipDialogOpen}
        title="Proceed with unreviewed items?"
        description={`${counts.pending} item(s) are still marked Pending and will not be added as verified skills. Continue to final analysis anyway?`}
        confirmLabel="Run Final Analysis"
        variant="primary"
        onConfirm={runFinalAnalysis}
        onCancel={() => setSkipDialogOpen(false)}
      />
    </div>
  );
}
