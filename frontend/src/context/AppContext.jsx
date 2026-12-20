import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_USER,
  INITIAL_RESUMES,
  INITIAL_ANALYSES,
  INITIAL_HIDDEN_SKILLS,
  INITIAL_IMPROVEMENTS,
  INITIAL_ROADMAP,
  INITIAL_PROJECT_BLUEPRINTS,
} from '../data/demoData';
import {
  IS_DEMO_MODE,
  API_BASE_URL,
  careerLensApi,
  previewExtractSkillsFromJD,
} from '../services/api';

const AppContext = createContext(null);

const STORAGE_KEY = 'careerlens_ai_state_v1';

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const saved = loadSavedState();

  const [isAuthenticated, setIsAuthenticated] = useState(saved?.isAuthenticated ?? true);
  const [user, setUser] = useState(saved?.user ?? INITIAL_USER);
  const [resumes, setResumes] = useState(saved?.resumes ?? INITIAL_RESUMES);
  const [analyses, setAnalyses] = useState(saved?.analyses ?? INITIAL_ANALYSES);
  const [hiddenSkills, setHiddenSkills] = useState(saved?.hiddenSkills ?? INITIAL_HIDDEN_SKILLS);
  const [improvements, setImprovements] = useState(saved?.improvements ?? INITIAL_IMPROVEMENTS);
  const [roadmap, setRoadmap] = useState(saved?.roadmap ?? INITIAL_ROADMAP);
  const [projectBlueprints, setProjectBlueprints] = useState(
    saved?.projectBlueprints ?? INITIAL_PROJECT_BLUEPRINTS
  );
  const [pendingVerification, setPendingVerification] = useState(
    saved?.pendingVerification ?? null
  );
  const [toasts, setToasts] = useState([]);
  const [backendStatus, setBackendStatus] = useState({
    checked: false,
    connected: false,
    geminiConfigured: false,
    supabaseConfigured: false,
    analysisMode: 'demo_heuristic',
    url: API_BASE_URL,
  });

  const checkBackendHealth = useCallback(async () => {
    if (IS_DEMO_MODE) {
      setBackendStatus({
        checked: true,
        connected: false,
        geminiConfigured: false,
        supabaseConfigured: false,
        analysisMode: 'demo_heuristic',
        url: API_BASE_URL,
      });
      return false;
    }

    try {
      const health = await careerLensApi.checkHealth();
      setBackendStatus({
        checked: true,
        connected: health?.status === 'ok',
        geminiConfigured: Boolean(health?.gemini_configured),
        supabaseConfigured: Boolean(health?.supabase_configured),
        analysisMode: health?.analysis_mode || 'demo_heuristic',
        url: API_BASE_URL,
      });
      return health?.status === 'ok';
    } catch {
      setBackendStatus({
        checked: true,
        connected: false,
        geminiConfigured: false,
        supabaseConfigured: false,
        analysisMode: 'demo_heuristic',
        url: API_BASE_URL,
      });
      return false;
    }
  }, []);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  const effectiveDemoMode = IS_DEMO_MODE || !backendStatus.connected;

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          isAuthenticated,
          user,
          resumes,
          analyses,
          hiddenSkills,
          improvements,
          roadmap,
          projectBlueprints,
          pendingVerification,
        })
      );
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    isAuthenticated,
    user,
    resumes,
    analyses,
    hiddenSkills,
    improvements,
    roadmap,
    projectBlueprints,
    pendingVerification,
  ]);

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const login = useCallback((email, name) => {
    setIsAuthenticated(true);
    setUser((prev) => ({
      ...prev,
      email: email || prev.email,
      name: name || prev.name,
    }));
    addToast('Signed in to CareerLens AI (Demo Mode).', 'success');
  }, [addToast]);

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    addToast('You have been logged out.', 'info');
  }, [addToast]);

  const updateUserProfile = useCallback((updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
    addToast('Profile settings saved.', 'success');
  }, [addToast]);

  const addResume = useCallback((fileMeta) => {
    const newResume = {
      id: fileMeta.backendResumeId || `res-${Date.now()}`,
      backendResumeId: fileMeta.backendResumeId || null,
      name: fileMeta.name,
      size: fileMeta.size,
      type: fileMeta.name.toLowerCase().endsWith('.docx') ? 'DOCX' : 'PDF',
      uploadedAt: new Date().toISOString().slice(0, 10),
      pages: fileMeta.pages || 1,
      isDefault: false,
      skillsCount: fileMeta.skillsCount ?? 12,
      summary:
        fileMeta.summary ||
        (fileMeta.backendResumeId
          ? 'Parsed via FastAPI backend (PyMuPDF / python-docx).'
          : 'Uploaded in Demo Mode. Start the FastAPI backend for live PDF / DOCX parsing.'),
    };
    setResumes((prev) => [newResume, ...prev]);
    addToast(`${fileMeta.name} added to My Resumes.`, 'success');
    return newResume;
  }, [addToast]);

  const setDefaultResume = useCallback((id) => {
    setResumes((prev) => prev.map((r) => ({ ...r, isDefault: r.id === id })));
    addToast('Default resume updated.', 'success');
  }, [addToast]);

  const deleteResume = useCallback((id) => {
    setResumes((prev) => prev.filter((r) => r.id !== id));
    addToast('Resume deleted.', 'info');
  }, [addToast]);

  const createDemoAnalysis = useCallback(({ jobTitle, company, jobDescription, resumeName, resumeSize, hitlContext }) => {
    const extracted = previewExtractSkillsFromJD(jobDescription);
    const approvedSet = new Set((hitlContext?.approvedSkills || []).map((s) => s.toLowerCase()));
    const rejectedSet = new Set((hitlContext?.rejectedSkills || []).map((s) => s.toLowerCase()));
    const humanNotes = hitlContext?.humanNotes || {};

    const strongList = extracted.required
      .filter((s) => !rejectedSet.has(s.toLowerCase()))
      .slice(0, 4)
      .map((s, idx) => ({
        name: s,
        confidence: approvedSet.has(s.toLowerCase()) ? 92 : 88 - idx * 4,
        evidence: humanNotes[s]
          ? `HITL verified by candidate: ${humanNotes[s]}`
          : `Demo preview match based on uploaded profile and "${jobTitle}" description.`,
      }));

    // Include HITL-approved skills not already present in strongList
    (hitlContext?.approvedSkills || []).forEach((s) => {
      if (!strongList.some((item) => item.name.toLowerCase() === s.toLowerCase())) {
        strongList.push({
          name: s,
          confidence: humanNotes[s] ? 86 : 74,
          evidence: humanNotes[s]
            ? `HITL verified by candidate: ${humanNotes[s]}`
            : 'Approved during HITL Skill Verification (Demo Mode).',
        });
      }
    });

    const missingList = extracted.preferred
      .filter((s) => !approvedSet.has(s.toLowerCase()))
      .slice(0, 2)
      .map((s) => ({
        name: s,
        priority: 'Medium',
        evidence: rejectedSet.has(s.toLowerCase())
          ? 'Confirmed missing / rejected during HITL Skill Verification.'
          : 'Mentioned as preferred in job description; not yet verified on sample resume.',
      }));
    const fallbackStrong = strongList.length
      ? strongList
      : [{ name: 'Python', confidence: 86, evidence: 'Sample baseline evidence from Demo Mode.' }];
    const fallbackMissing = missingList.length
      ? missingList
      : [{ name: 'Docker', priority: 'High', evidence: 'No container deployment evidence detected in demo profile.' }];

    const overallScore = Math.min(91, Math.max(66, 72 + fallbackStrong.length * 4 - fallbackMissing.length * 2));
    const hitlVerified = Boolean(hitlContext);
    const hitlSummary = hitlVerified
      ? `Human-verified via Skill Verification: ${hitlContext.approvedSkills?.length || 0} approved/edited, ${hitlContext.rejectedSkills?.length || 0} rejected.`
      : null;

    const newAnalysis = {
      id: `analysis-${Date.now()}`,
      jobTitle: jobTitle.trim(),
      company: company.trim() || 'Target Company',
      date: new Date().toISOString().slice(0, 10),
      resumeId: 'uploaded-demo',
      resumeName: resumeName || 'Uploaded_Resume.pdf',
      overallScore,
      isSimulatedDemo: true,
      hitlVerified,
      hitlSummary,
      scoreBreakdown: {
        technicalSkills: Math.min(94, overallScore + 4),
        projectRelevance: Math.min(92, overallScore + 6),
        experienceRelevance: Math.max(58, overallScore - 11),
        education: 88,
        tools: Math.max(55, overallScore - 8),
      },
      skills: {
        strong: fallbackStrong,
        partial: [
          {
            name: 'System Testing & Documentation',
            confidence: 61,
            evidence: 'Partial evidence in sample projects; add explicit testing details to strengthen.',
          },
        ],
        transferable: [
          {
            name: 'Cross-functional Communication',
            confidence: 70,
            evidence: 'Team project presentation experience transfers well to collaborative engineering roles.',
          },
        ],
        missing: fallbackMissing,
      },
      experienceRelevance: [
        {
          title: 'Primary Technical Project',
          type: 'Project',
          relevance: 'High',
          score: Math.min(90, overallScore + 5),
          analysis: `Sample relevance evaluation for ${jobTitle} (${resumeSize || 'uploaded file'}). Connect FastAPI + Gemini backend for real document parsing.`,
          gap: 'Quantify your actual contribution and evaluation steps without fabricating metrics.',
        },
      ],
      requirementsComparison: [
        ...fallbackStrong.map((s) => ({
          requirement: `${s.name} proficiency`,
          type: 'Mandatory',
          evidence: s.evidence,
          status: 'Strong Match',
          explanation: 'Demo Mode sample classification.',
        })),
        ...fallbackMissing.map((s) => ({
          requirement: `${s.name} experience`,
          type: 'Preferred',
          evidence: s.evidence,
          status: 'Missing',
          explanation: 'Demo Mode sample classification.',
        })),
      ],
      aiExplanation: {
        goodFit: [
          `Your uploaded profile aligns with core foundations extracted for ${jobTitle}.`,
          'Project-based evidence is a strong starting point for early-career roles.',
        ],
        needsImprovement: [
          'Connect the live Gemini API backend to replace this Demo Mode preview with contextual extraction from your actual PDF/DOCX.',
        ],
        insufficientlyDemonstrated: [
          'Testing, deployment, and collaboration workflows could be communicated more explicitly.',
        ],
        poorlyCommunicated: [
          'Use structured action + context + verifiable outcome phrasing for each project bullet.',
        ],
      },
    };

    setAnalyses((prev) => [newAnalysis, ...prev]);
    addToast('Demo analysis generated (sample preview mode).', 'success');
    return newAnalysis;
  }, [addToast]);

  const saveLiveAnalysis = useCallback(
    ({ analysis, newHiddenSkills, newImprovements, newRoadmap }) => {
      setAnalyses((prev) => [analysis, ...prev]);
      if (Array.isArray(newHiddenSkills) && newHiddenSkills.length > 0) {
        setHiddenSkills(newHiddenSkills);
      }
      if (Array.isArray(newImprovements) && newImprovements.length > 0) {
        setImprovements(newImprovements);
      }
      if (Array.isArray(newRoadmap) && newRoadmap.length > 0) {
        setRoadmap(newRoadmap);
      }
      addToast('Analysis complete via live FastAPI backend!', 'success');
      return analysis;
    },
    [addToast]
  );

  const deleteAnalysis = useCallback((id) => {
    setAnalyses((prev) => prev.filter((a) => a.id !== id));
    addToast('Analysis record deleted.', 'info');
  }, [addToast]);

  const updateHiddenSkill = useCallback((id, status, userNote = '') => {
    setHiddenSkills((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status, userNote: userNote !== '' ? userNote : item.userNote }
          : item
      )
    );
    if (backendStatus.connected) {
      const actionMap = { confirmed: 'confirm', edited: 'edit', rejected: 'reject' };
      careerLensApi
        .confirmFeedback({
          item_type: 'hidden_skill',
          item_id: id,
          action: actionMap[status] || 'confirm',
          user_note: userNote,
        })
        .catch(() => {
          // Keep optimistic local update even if backend session restarted
        });
    }
    const messages = {
      confirmed: 'Skill confirmed and verified by you.',
      edited: 'Skill confirmation updated.',
      rejected: 'Inferred skill rejected and excluded.',
    };
    addToast(messages[status] || 'Skill status updated.', status === 'rejected' ? 'info' : 'success');
  }, [addToast, backendStatus.connected]);

  const updateImprovement = useCallback((id, status, customText) => {
    setImprovements((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              improved: customText !== undefined ? customText : item.improved,
            }
          : item
      )
    );
    if (backendStatus.connected) {
      const actionMap = { accepted: 'accept', edited: 'edit', rejected: 'reject' };
      careerLensApi
        .confirmFeedback({
          item_type: 'improvement_suggestion',
          item_id: id,
          action: actionMap[status] || 'accept',
          edited_text: customText,
        })
        .catch(() => {
          // Keep optimistic local update even if backend session restarted
        });
    }
    const messages = {
      accepted: 'Suggestion accepted (grounded in source evidence).',
      edited: 'Edited suggestion saved.',
      rejected: 'Suggestion rejected.',
    };
    addToast(messages[status] || 'Suggestion updated.', status === 'rejected' ? 'info' : 'success');
  }, [addToast, backendStatus.connected]);

  const toggleRoadmapTask = useCallback((id) => {
    setRoadmap((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const addProjectBlueprint = useCallback((blueprint) => {
    setProjectBlueprints((prev) => [blueprint, ...prev]);
    addToast(`Completion blueprint created for "${blueprint.projectTitle}".`, 'success');
    return blueprint;
  }, [addToast]);

  const toggleProjectMilestone = useCallback((projectId, milestoneId) => {
    setProjectBlueprints((prev) =>
      prev.map((proj) =>
        proj.id !== projectId
          ? proj
          : {
              ...proj,
              milestones: proj.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
      )
    );
  }, []);

  const deleteProjectBlueprint = useCallback((projectId) => {
    setProjectBlueprints((prev) => prev.filter((p) => p.id !== projectId));
    addToast('Project blueprint removed.', 'info');
  }, [addToast]);

  const updateVerificationItem = useCallback((itemId, updates) => {
    setPendingVerification((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        items: (prev.items || []).map((item) =>
          item.id === itemId ? { ...item, ...updates } : item
        ),
      };
    });
  }, []);

  const clearPendingVerification = useCallback(() => {
    setPendingVerification(null);
  }, []);

  const resetDemoData = useCallback(() => {
    setUser(INITIAL_USER);
    setResumes(INITIAL_RESUMES);
    setAnalyses(INITIAL_ANALYSES);
    setHiddenSkills(INITIAL_HIDDEN_SKILLS);
    setImprovements(INITIAL_IMPROVEMENTS);
    setRoadmap(INITIAL_ROADMAP);
    setProjectBlueprints(INITIAL_PROJECT_BLUEPRINTS);
    setPendingVerification(null);
    addToast('Demo data restored to defaults.', 'info');
  }, [addToast]);

  const value = {
    isDemoMode: effectiveDemoMode,
    backendStatus,
    checkBackendHealth,
    isAuthenticated,
    user,
    resumes,
    analyses,
    hiddenSkills,
    improvements,
    roadmap,
    projectBlueprints,
    pendingVerification,
    setPendingVerification,
    updateVerificationItem,
    clearPendingVerification,
    toasts,
    addToast,
    dismissToast,
    login,
    logout,
    updateUserProfile,
    addResume,
    setDefaultResume,
    deleteResume,
    createDemoAnalysis,
    saveLiveAnalysis,
    deleteAnalysis,
    updateHiddenSkill,
    updateImprovement,
    toggleRoadmapTask,
    addProjectBlueprint,
    toggleProjectMilestone,
    deleteProjectBlueprint,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
