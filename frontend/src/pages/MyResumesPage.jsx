import { useRef, useState } from 'react';
import { FileText, UploadCloud, Trash2, CheckCircle2, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function MyResumesPage() {
  const { resumes, addResume, setDefaultResume, deleteResume, addToast } = useApp();
  const inputRef = useRef(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleFileChange = (file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      addToast('Only PDF and DOCX files are supported.', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('File exceeds the 5 MB limit.', 'error');
      return;
    }
    addResume({
      name: file.name,
      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    });
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
            My Resumes
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Manage Uploaded Documents
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep tailored versions ready for different job tracks and delete files anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="btn-primary shrink-0"
        >
          <UploadCloud className="h-4 w-4" />
          Upload Resume
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => handleFileChange(e.target.files?.[0])}
        />
      </div>

      {resumes.length === 0 ? (
        <div className="card p-10 text-center">
          <FileText className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-800">No resumes uploaded yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Upload a PDF or DOCX document to reuse across analyses.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="btn-primary mt-5"
          >
            Upload Your First Resume
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {resumes.map((resume) => (
            <div key={resume.id} className="card flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand-blue">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-sm font-bold text-slate-900">
                      {resume.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {resume.type} · {resume.size} · Uploaded {resume.uploadedAt}
                    </p>
                  </div>
                </div>
                {resume.isDefault && (
                  <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                    <CheckCircle2 className="h-3 w-3" />
                    Default
                  </span>
                )}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600">
                {resume.summary}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs font-medium text-slate-500">
                  {resume.skillsCount} extracted skills
                </span>
                <div className="flex items-center gap-2">
                  {!resume.isDefault && (
                    <button
                      type="button"
                      onClick={() => setDefaultResume(resume.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Set Default
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(resume)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete uploaded resume?"
        description={`"${deleteTarget?.name}" will be removed from My Resumes.`}
        confirmLabel="Delete File"
        onConfirm={() => {
          if (deleteTarget) deleteResume(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
