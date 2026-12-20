import { useState, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UploadCloud,
  FileText,
  X,
  RefreshCw,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  careerLensApi,
  adaptSkillVerification,
  adaptMatchResponse,
  adaptHiddenSkills,
  adaptImprovements,
  adaptRoadmap,
  previewExtractSkillsFromJD,
} from '../services/api';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

const SAMPLE_JD = `We are hiring a Junior Machine Learning Engineer to build and evaluate predictive models on structured data.

Required Skills:
- Strong proficiency in Python, pandas, scikit-learn, and SQL (PostgreSQL)
- Experience with Data Preprocessing and supervised Machine Learning workflows
- Familiarity with REST API development (FastAPI) and Git

Preferred / Nice to have:
- Docker containerization and CI/CD (GitHub Actions)
- MLflow experiment tracking
- Basic familiarity with AWS or GCP`;

export function NewAnalysisPage() {
  const navigate = useNavigate();
  const {
    resumes,
    addResume,
    createDemoAnalysis,
    saveLiveAnalysis,
    setPendingVerification,
    addToast,
    isDemoMode,
    backendStatus,
  } = useApp();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedExistingId, setSelectedExistingId] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const [jobTitle, setJobTitle] = useState('');
  const [company, setCompany] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  const [error, setError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState('');

  const extractedPreview = useMemo(
    () => previewExtractSkillsFromJD(jobDescription),
    [jobDescription]
  );

  const formatBytes = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const simulateUploadProgress = () => {
    setUploadProgress(15);
    const steps = [42, 74, 92, 100];
    steps.forEach((value, idx) => {
      setTimeout(() => setUploadProgress(value), (idx + 1) * 140);
    });
  };

  const validateAndAcceptFile = (file) => {
    setError('');
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    const isValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    if (!isValidExt) {
      setError('Unsupported file format. Please upload a PDF or DOCX resume.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File exceeds the 5 MB size limit. Please upload a smaller file.');
      return;
    }
    setSelectedExistingId('');
    setSelectedFile({
      raw: file,
      name: file.name,
      size: formatBytes(file.size),
      type: lowerName.endsWith('.docx') ? 'DOCX' : 'PDF',
    });
    simulateUploadProgress();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    validateAndAcceptFile(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setSelectedExistingId('');
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSelectExisting = (id) => {
    setError('');
    setSelectedFile(null);
    setSelectedExistingId(id);
    setUploadProgress(id ? 100 : 0);
  };

  const handleFillSampleJD = () => {
    setJobTitle('Junior Machine Learning Engineer');
    setCompany('NovaMetric Labs');
    setJobDescription(SAMPLE_JD);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const existingResume = resumes.find((r) => r.id === selectedExistingId);
    if (!selectedFile && !existingResume) {
      setError('Please upload a PDF/DOCX resume or choose a saved resume before analyzing.');
      return;
    }
    if (!jobTitle.trim()) {
      setError('Please enter the target job title.');
      return;
    }
    if (jobDescription.trim().length < 40) {
      setError('Please paste a more complete job description (at least 40 characters).');
      return;
    }

    // Live FastAPI Backend flow when connected
    if (backendStatus.connected) {
      setIsAnalyzing(true);
      try {
        let resumeId = existingResume?.backendResumeId || null;

        if (selectedFile?.raw) {
          setAnalysisStep('Uploading & parsing resume with FastAPI (PyMuPDF / python-docx)...');
          const formData = new FormData();
          formData.append('file', selectedFile.raw);
          const uploaded = await careerLensApi.uploadResume(formData);
          resumeId = uploaded.resume_id;
          addResume({
            ...selectedFile,
            backendResumeId: uploaded.resume_id,
            pages: uploaded.page_count,
            skillsCount: uploaded.detected_skills?.length || 0,
            summary: uploaded.preview_snippet || 'Parsed via FastAPI backend.',
          });
        }

        if (resumeId) {
          // Step 2: Human-in-the-Loop (HITL) Skill Consistency Verification
          setAnalysisStep('Checking Skills section vs. Projects & Work Experience (HITL)...');
          const verificationRaw = await careerLensApi.verifySkills({
            resume_id: resumeId,
            job_title: jobTitle.trim(),
            company: company.trim(),
            job_description: jobDescription.trim(),
          });
          const verification = adaptSkillVerification(verificationRaw);

          if (verification.needsVerification && verification.items.length > 0) {
            setPendingVerification({
              ...verification,
              pendingJobContext: {
                jobTitle: jobTitle.trim(),
                company: company.trim(),
                jobDescription: jobDescription.trim(),
                resumeName: selectedFile?.name || existingResume?.name,
                resumeSize: selectedFile?.size || existingResume?.size,
                isDemo: false,
              },
            });
            setIsAnalyzing(false);
            addToast(
              `Skill verification needed: ${verification.items.length} inconsistency or missing item(s) detected. Please review before final analysis.`,
              'info'
            );
            navigate(`/skill-verification/${verification.verificationId}`);
            return;
          }

          // No issues detected -> proceed with normal resume analysis workflow
          setAnalysisStep('No skill inconsistencies found. Running contextual match analysis...');
          const matchData = await careerLensApi.analyzeMatch({
            resume_id: resumeId,
            job_title: jobTitle.trim(),
            company: company.trim(),
            job_description: jobDescription.trim(),
          });

          setAnalysisStep('Generating Truth Guard suggestions & learning roadmap...');
          const [improveRes, roadmapRes] = await Promise.all([
            careerLensApi
              .improveResume({
                resume_id: resumeId,
                target_role: jobTitle.trim(),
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
          setIsAnalyzing(false);
          navigate(`/analysis/${adapted.id}`);
          return;
        }
      } catch (err) {
        setIsAnalyzing(false);
        setError(
          err?.message ||
            'Failed to analyze via FastAPI backend. Check that your server is running on port 8000.'
        );
        return;
      }
    }

    // Explicit Demo Mode fallback (when backend is offline or a sample-only resume is chosen)
    setIsAnalyzing(true);
    setAnalysisStep('Extracting structured resume sections (Demo Mode)...');

    if (selectedFile) {
      addResume(selectedFile);
    }

    setTimeout(() => {
      setAnalysisStep('Extracting mandatory & preferred job requirements...');
    }, 600);
    setTimeout(() => {
      setAnalysisStep('Running contextual skill match & Truth Guard checks...');
    }, 1250);
    setTimeout(() => {
      const result = createDemoAnalysis({
        jobTitle,
        company,
        jobDescription,
        resumeName: selectedFile?.name || existingResume?.name,
        resumeSize: selectedFile?.size || existingResume?.size,
      });
      setIsAnalyzing(false);
      navigate(`/analysis/${result.id}`);
    }, 1900);
  };

  const activeResumeName =
    selectedFile?.name || resumes.find((r) => r.id === selectedExistingId)?.name;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
          New Analysis
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Analyze Resume vs. Job Description
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Upload your resume and paste the target role to inspect contextual alignment, hidden skills, and gaps.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-12" noValidate>
        {/* Left: Resume Upload */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card p-6">
            <h2 className="text-base font-bold text-slate-900">1. Upload Resume</h2>
            <p className="mt-1 text-xs text-slate-500">
              Supports PDF and DOCX up to 5 MB. Files are validated before submission.
            </p>

            {!selectedFile && !selectedExistingId ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                }}
                className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragging
                    ? 'border-brand-blue bg-blue-50/70'
                    : 'border-slate-300 bg-slate-50/70 hover:border-brand-blue hover:bg-blue-50/30'
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-blue shadow-sm">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-800">
                  Drag &amp; drop your resume here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  or click to browse your device (.pdf, .docx)
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-brand-blue">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {activeResumeName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {selectedFile
                        ? `${selectedFile.type} · ${selectedFile.size}`
                        : 'Selected from My Resumes'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                    aria-label="Remove resume"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                      {uploadProgress === 100 ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Ready for analysis
                        </>
                      ) : (
                        'Validating document...'
                      )}
                    </span>
                    <span className="font-semibold text-slate-600">{uploadProgress}%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-brand-blue transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Replace file
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveFile}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              className="hidden"
              onChange={(e) => validateAndAcceptFile(e.target.files?.[0])}
            />

            {resumes.length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <label
                  htmlFor="existing-resume"
                  className="mb-1.5 block text-xs font-semibold text-slate-600"
                >
                  Or pick a previously uploaded resume
                </label>
                <select
                  id="existing-resume"
                  value={selectedExistingId}
                  onChange={(e) => handleSelectExisting(e.target.value)}
                  className="input-field"
                >
                  <option value="">— Select saved resume —</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.type})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <p className="leading-relaxed">
                <strong>Privacy &amp; Truth Guard:</strong> Uploaded files are never executed and AI suggestions will never fabricate experience, metrics, or certifications.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Job Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">2. Job Description Details</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Paste the full posting so we can separate mandatory vs. preferred skills.
                </p>
              </div>
              <button
                type="button"
                onClick={handleFillSampleJD}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-brand-blue hover:bg-blue-100"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load sample JD
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="job-title" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Job Title <span className="text-rose-500">*</span>
                </label>
                <input
                  id="job-title"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g., Junior Machine Learning Engineer"
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="company-name" className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Company Name <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <input
                  id="company-name"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g., NovaMetric Labs"
                  className="input-field"
                />
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="job-desc" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Job Description <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="job-desc"
                rows={8}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste responsibilities, required skills, preferred qualifications, and tools here..."
                className="input-field resize-y"
              />
              <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
                <span>{jobDescription.length} characters</span>
                <span>Include a &ldquo;Preferred&rdquo; section for sharper separation</span>
              </div>
            </div>

            {/* Live extracted skills preview */}
            {(extractedPreview.required.length > 0 || extractedPreview.preferred.length > 0) && (
              <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-700">
                  Live Skill Extraction Preview
                </p>
                {extractedPreview.required.length > 0 && (
                  <div className="mt-2.5">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Required / Core
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {extractedPreview.required.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-800"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {extractedPreview.preferred.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                      Preferred / Bonus
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {extractedPreview.preferred.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-medium text-violet-800"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isAnalyzing}
              className="btn-primary mt-6 w-full justify-center py-3.5 text-sm"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {analysisStep || 'Analyzing...'}
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze My Job Readiness
                </>
              )}
            </button>

            {isDemoMode ? (
              <p className="mt-3 text-center text-[11px] text-slate-500">
                Running in explicit <strong>DEMO MODE</strong>. Results use sample structured analysis until the FastAPI backend is connected.
              </p>
            ) : (
              <p className="mt-3 text-center text-[11px] text-emerald-700">
                Connected to live FastAPI backend (
                <strong>
                  {backendStatus.geminiConfigured ? 'Gemini AI Mode' : 'Phase 2 Heuristic Mode'}
                </strong>
                ). Upload a PDF or DOCX for real document extraction.
              </p>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
