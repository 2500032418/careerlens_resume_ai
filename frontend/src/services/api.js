// API Service Layer for CareerLens AI
// Automatically probes the FastAPI backend (/health) when VITE_DEMO_MODE is not forced to "true".
// Falls back cleanly to explicitly labeled Demo Mode if the backend is unreachable.

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';

export const API_ENDPOINTS = {
  health: '/health',
  uploadResume: '/api/resume/upload',
  extractResume: '/api/resume/extract',
  verifySkills: '/api/resume/verify-skills',
  getSkillVerification: (id) => `/api/resume/verify-skills/${id}`,
  confirmSkillVerification: '/api/resume/verify-skills/confirm',
  analyzeJob: '/api/job/analyze',
  analyzeMatch: '/api/match/analyze',
  getMatch: (id) => `/api/match/${id}`,
  improveResume: '/api/resume/improve',
  generateRoadmap: '/api/roadmap/generate',
  confirmFeedback: '/api/feedback/confirm',
  completeProject: '/api/project/complete',
};

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      errorMessage = data.detail || data.message || errorMessage;
    } catch {
      // Fallback to status message
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

export const careerLensApi = {
  checkHealth: () => request(API_ENDPOINTS.health, { method: 'GET' }),
  uploadResume: (formData) => request(API_ENDPOINTS.uploadResume, { method: 'POST', body: formData }),
  extractResume: (payload) => request(API_ENDPOINTS.extractResume, { method: 'POST', body: JSON.stringify(payload) }),
  verifySkills: (payload) => request(API_ENDPOINTS.verifySkills, { method: 'POST', body: JSON.stringify(payload) }),
  getSkillVerification: (id) => request(API_ENDPOINTS.getSkillVerification(id), { method: 'GET' }),
  confirmSkillVerification: (payload) => request(API_ENDPOINTS.confirmSkillVerification, { method: 'POST', body: JSON.stringify(payload) }),
  analyzeJob: (payload) => request(API_ENDPOINTS.analyzeJob, { method: 'POST', body: JSON.stringify(payload) }),
  analyzeMatch: (payload) => request(API_ENDPOINTS.analyzeMatch, { method: 'POST', body: JSON.stringify(payload) }),
  getMatch: (id) => request(API_ENDPOINTS.getMatch(id), { method: 'GET' }),
  improveResume: (payload) => request(API_ENDPOINTS.improveResume, { method: 'POST', body: JSON.stringify(payload) }),
  generateRoadmap: (payload) => request(API_ENDPOINTS.generateRoadmap, { method: 'POST', body: JSON.stringify(payload) }),
  confirmFeedback: (payload) => request(API_ENDPOINTS.confirmFeedback, { method: 'POST', body: JSON.stringify(payload) }),
  completeProject: (payload) => request(API_ENDPOINTS.completeProject, { method: 'POST', body: JSON.stringify(payload) }),
};

// Map FastAPI snake_case MatchAnalyzeResponse to the frontend camelCase shape.
export function adaptMatchResponse(data) {
  return {
    id: data.id,
    jobTitle: data.job_title,
    company: data.company,
    date: data.date,
    resumeId: data.resume_id,
    resumeName: data.resume_name,
    overallScore: data.overall_score,
    analysisMode: data.analysis_mode,
    modeNotice: data.mode_notice,
    hitlVerified: Boolean(data.hitl_verified),
    hitlSummary: data.hitl_summary || null,
    isSimulatedDemo: false,
    scoreBreakdown: {
      technicalSkills: data.score_breakdown.technical_skills,
      projectRelevance: data.score_breakdown.project_relevance,
      experienceRelevance: data.score_breakdown.experience_relevance,
      education: data.score_breakdown.education,
      tools: data.score_breakdown.tools,
    },
    skills: {
      strong: data.skills.strong || [],
      partial: data.skills.partial || [],
      transferable: data.skills.transferable || [],
      missing: data.skills.missing || [],
    },
    experienceRelevance: (data.experience_relevance || []).map((exp) => ({
      title: exp.title,
      type: exp.type,
      relevance: exp.relevance,
      score: exp.score,
      analysis: exp.analysis,
      gap: exp.gap,
    })),
    requirementsComparison: (data.requirements_comparison || []).map((row) => ({
      requirement: row.requirement,
      type: row.type,
      evidence: row.evidence,
      status: row.status,
      explanation: row.explanation,
    })),
    aiExplanation: {
      goodFit: data.ai_explanation?.good_fit || [],
      needsImprovement: data.ai_explanation?.needs_improvement || [],
      insufficientlyDemonstrated: data.ai_explanation?.insufficiently_demonstrated || [],
      poorlyCommunicated: data.ai_explanation?.poorly_communicated || [],
    },
  };
}

export function adaptHiddenSkills(items = []) {
  return items.map((item) => ({
    id: item.id,
    skill: item.skill,
    sourceProject: item.source_project,
    evidence: item.evidence,
    relevance: item.relevance,
    confidence: item.confidence,
    status: item.status || 'pending',
    userNote: item.user_note || '',
  }));
}

export function adaptImprovements(items = []) {
  return items.map((item) => ({
    id: item.id,
    section: item.section,
    issue: item.issue,
    original: item.original,
    improved: item.improved,
    explanation: item.explanation,
    evidence: item.evidence,
    missingEvidenceNote: item.missing_evidence_note,
    keywordsAdded: item.keywords_added || [],
    status: item.status || 'pending',
  }));
}

export function adaptRoadmap(items = []) {
  return items.map((task) => ({
    id: task.id,
    horizon: task.horizon,
    skill: task.skill,
    title: task.title,
    description: task.description,
    duration: task.duration,
    priority: task.priority,
    completed: Boolean(task.completed),
    resources: task.resources || [],
  }));
}

export function adaptSkillVerification(data) {
  return {
    verificationId: data.verification_id,
    resumeId: data.resume_id,
    resumeName: data.resume_name,
    needsVerification: Boolean(data.needs_verification),
    summary: data.summary || '',
    listedSkills: data.listed_skills || [],
    evidencedSkills: data.evidenced_skills || [],
    consistentSkills: data.consistent_skills || [],
    sectionWarnings: data.section_warnings || [],
    items: (data.items || []).map((item) => ({
      id: item.id,
      skill: item.skill,
      issueType: item.issue_type,
      severity: item.severity || 'Medium',
      inSkillsSection: Boolean(item.in_skills_section),
      inProjectsOrExperience: Boolean(item.in_projects_or_experience),
      sourceSection: item.source_section || '',
      evidence: item.evidence || '',
      aiRecommendation: item.ai_recommendation || '',
      suggestedAction: item.suggested_action || '',
      status: item.status || 'pending',
      editedSkill: item.edited_skill || '',
      userNote: item.user_note || '',
    })),
    analysisMode: data.analysis_mode || 'demo_heuristic',
    modeNotice: data.mode_notice || '',
  };
}

export function adaptProjectBlueprint(data) {
  return {
    id: data.id,
    projectTitle: data.project_title,
    currentStage: data.current_stage,
    estimatedCompletionPct: data.estimated_completion_pct,
    missingPillars: data.missing_pillars || [],
    milestones: (data.milestones || []).map((m) => ({
      id: m.id,
      phase: m.phase,
      title: m.title,
      description: m.description,
      deliverable: m.deliverable,
      estimatedHours: m.estimated_hours,
      priority: m.priority,
      completed: Boolean(m.completed),
    })),
    folderStructure: data.folder_structure || '',
    readmeTemplate: data.readme_template || '',
    showcaseBullets: (data.showcase_bullets || []).map((b) => ({
      bulletTemplate: b.bullet_template,
      unlockRequirement: b.unlock_requirement,
      truthGuardNote: b.truth_guard_note,
    })),
    analysisMode: data.analysis_mode || 'demo_heuristic',
    modeNotice: data.mode_notice || '',
  };
}

// Lightweight client-side skill extractor used only for interactive preview on the
// Job Description input page before the backend Gemini analysis runs.
const KNOWN_SKILLS = [
  'Python', 'JavaScript', 'TypeScript', 'React', 'FastAPI', 'Django', 'Flask',
  'SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker', 'Kubernetes',
  'Git', 'GitHub Actions', 'CI/CD', 'AWS', 'GCP', 'Azure', 'Machine Learning',
  'Deep Learning', 'Scikit-learn', 'PyTorch', 'TensorFlow', 'pandas', 'NumPy',
  'NLP', 'LLM', 'MLflow', 'REST API', 'GraphQL', 'pytest', 'Power BI', 'Tableau',
  'Data Preprocessing', 'Feature Engineering', 'Tailwind CSS', 'Node.js',
];

export function previewExtractSkillsFromJD(text = '') {
  if (!text.trim()) return { required: [], preferred: [] };
  const lower = text.toLowerCase();
  const preferredSplit = lower.search(/preferred|nice to have|bonus|plus/);
  const requiredText = preferredSplit >= 0 ? text.slice(0, preferredSplit).toLowerCase() : lower;
  const preferredText = preferredSplit >= 0 ? text.slice(preferredSplit).toLowerCase() : '';

  const required = KNOWN_SKILLS.filter((skill) => {
    const token = skill.toLowerCase();
    return requiredText.includes(token);
  });

  const preferred = KNOWN_SKILLS.filter((skill) => {
    const token = skill.toLowerCase();
    return preferredText.includes(token) && !required.includes(skill);
  });

  return { required, preferred };
}
