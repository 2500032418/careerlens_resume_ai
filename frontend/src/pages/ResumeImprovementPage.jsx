import { useState } from 'react';
import {
  Check,
  Edit3,
  ShieldCheck,
  X,
  AlertTriangle,
  Wand2,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';

export function ResumeImprovementPage() {
  const { improvements, updateImprovement } = useApp();
  const [editingId, setEditingId] = useState(null);
  const [draftText, setDraftText] = useState('');

  const acceptedCount = improvements.filter(
    (i) => i.status === 'accepted' || i.status === 'edited'
  ).length;

  const beginEdit = (item) => {
    setEditingId(item.id);
    setDraftText(item.improved);
  };

  const saveEdit = (id) => {
    if (!draftText.trim()) return;
    updateImprovement(id, 'edited', draftText.trim());
    setEditingId(null);
    setDraftText('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-violet">
            Resume Improvement Studio
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Truthful, Evidence-Backed Bullet Upgrades
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Compare your original resume bullets side-by-side with clearer, stronger phrasing.
          </p>
        </div>
        <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
          {acceptedCount} of {improvements.length} accepted
        </span>
      </div>

      {/* Truth Guard Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
        <p className="leading-relaxed">
          <strong>Resume Truth Guard Policy:</strong> Rewrites never fabricate skills, achievements, certifications, projects, or numerical metrics. Every change traces directly to your original text or candidate-confirmed evidence.
        </p>
      </div>

      {/* Side-by-side cards */}
      <div className="space-y-6">
        {improvements.map((item) => {
          const isEditing = editingId === item.id;
          const badgeStatus =
            item.status === 'accepted'
              ? 'Accepted'
              : item.status === 'edited'
              ? 'Edited'
              : item.status === 'rejected'
              ? 'Rejected'
              : 'Pending';

          return (
            <div key={item.id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/70 px-6 py-4">
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.section}</p>
                  <p className="text-xs text-slate-500">{item.issue}</p>
                </div>
                <StatusBadge status={badgeStatus} />
              </div>

              <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                {/* Left: Original */}
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <FileText className="h-3.5 w-3.5" />
                    Original Resume Text
                  </div>
                  <p className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                    {item.original}
                  </p>

                  <div className="mt-4 rounded-xl bg-amber-50/80 p-3.5 text-xs text-amber-900">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <div>
                        <p className="font-semibold">Missing evidence note</p>
                        <p className="mt-0.5 leading-relaxed">{item.missingEvidenceNote}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right: AI Improved */}
                <div className="p-6">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-violet">
                    <Wand2 className="h-3.5 w-3.5" />
                    AI-Improved Suggestion
                  </div>

                  {isEditing ? (
                    <div className="mt-3 space-y-2.5">
                      <textarea
                        rows={4}
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        className="input-field text-sm leading-relaxed"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveEdit(item.id)}
                          className="btn-primary py-1.5 text-xs"
                        >
                          Save Edited Text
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
                    <p className="mt-3 rounded-xl border border-violet-200 bg-violet-50/40 p-4 text-sm leading-relaxed text-slate-900">
                      {item.improved}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.keywordsAdded.map((kw) => (
                      <span
                        key={kw}
                        className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-brand-blue"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-slate-600">
                    <strong className="text-slate-800">Why this works:</strong> {item.explanation}
                  </p>
                  <p className="mt-2 text-xs text-emerald-700">
                    <strong>Supporting evidence:</strong> {item.evidence}
                  </p>

                  {!isEditing && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateImprovement(item.id, 'accepted')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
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
                        onClick={() => updateImprovement(item.id, 'rejected')}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
