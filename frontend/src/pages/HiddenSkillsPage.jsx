import { useState } from 'react';
import {
  Check,
  Edit3,
  Lightbulb,
  ShieldCheck,
  X,
  Info,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/StatusBadge';

export function HiddenSkillsPage() {
  const { hiddenSkills, updateHiddenSkill } = useApp();
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');

  const filtered = hiddenSkills.filter((item) => {
    if (filter === 'all') return true;
    if (filter === 'verified') return item.status === 'confirmed' || item.status === 'edited';
    return item.status === filter;
  });

  const counts = {
    pending: hiddenSkills.filter((s) => s.status === 'pending').length,
    verified: hiddenSkills.filter((s) => s.status === 'confirmed' || s.status === 'edited').length,
    rejected: hiddenSkills.filter((s) => s.status === 'rejected').length,
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setNoteDraft(item.userNote || '');
  };

  const saveEdit = (id) => {
    updateHiddenSkill(id, 'edited', noteDraft.trim());
    setEditingId(null);
    setNoteDraft('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-600">
            Hidden Skill Discovery
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Uncover Skills Buried in Your Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Review AI-inferred skills and confirm only what you genuinely performed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="badge bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200">
            {counts.pending} Pending
          </span>
          <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
            {counts.verified} Verified
          </span>
          <span className="badge bg-rose-50 text-rose-700 ring-1 ring-rose-200">
            {counts.rejected} Rejected
          </span>
        </div>
      </div>

      {/* Safeguard Callout */}
      <div className="flex items-start gap-3 rounded-2xl border border-cyan-200 bg-cyan-50/70 p-4 text-xs text-cyan-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-700" />
        <p className="leading-relaxed">
          <strong>Resume Truth Guard Active:</strong> Inferred skills are <em>never</em> automatically converted into verified resume skills. Each item stays tagged as <strong>AI-inferred</strong> until you explicitly click Confirm, Edit, or Reject.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: 'all', label: `All (${hiddenSkills.length})` },
          { key: 'pending', label: `Awaiting Review (${counts.pending})` },
          { key: 'verified', label: `Verified (${counts.verified})` },
          { key: 'rejected', label: `Rejected (${counts.rejected})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              filter === tab.key
                ? 'border-brand-blue bg-blue-50 text-brand-blue'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <Info className="mx-auto h-6 w-6 text-slate-400" />
          <p className="mt-2 text-sm font-semibold text-slate-700">
            No skills in this filter
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Switch tabs above to inspect other inferred abilities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map((item) => {
            const isVerified = item.status === 'confirmed' || item.status === 'edited';
            const isRejected = item.status === 'rejected';
            const isEditing = editingId === item.id;

            return (
              <div
                key={item.id}
                className={`card flex flex-col p-6 ${isRejected ? 'opacity-75' : ''}`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">{item.skill}</h2>
                      <p className="text-xs text-slate-500">From: {item.sourceProject}</p>
                    </div>
                  </div>
                  <StatusBadge
                    status={
                      isVerified
                        ? 'Verified'
                        : isRejected
                        ? 'Rejected'
                        : 'AI-inferred'
                    }
                    label={
                      item.status === 'edited'
                        ? 'Verified & Edited'
                        : isVerified
                        ? 'Candidate Confirmed'
                        : isRejected
                        ? 'Rejected'
                        : 'AI-inferred'
                    }
                  />
                </div>

                <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Resume Evidence
                  </p>
                  <p className="mt-1 italic leading-relaxed">{item.evidence}</p>
                </div>

                <p className="mt-3.5 text-xs leading-relaxed text-slate-600">
                  <strong className="text-slate-800">Why it may be relevant:</strong>{' '}
                  {item.relevance}
                </p>

                {item.userNote && !isEditing && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
                    <strong>Your confirmation note:</strong> {item.userNote}
                  </div>
                )}

                {isEditing && (
                  <div className="mt-4 space-y-2">
                    <label
                      htmlFor={`note-${item.id}`}
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Clarify exactly what you performed (factual details only)
                    </label>
                    <textarea
                      id={`note-${item.id}`}
                      rows={2}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="e.g., Handled missing values and one-hot encoded categorical columns in pandas."
                      className="input-field text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => saveEdit(item.id)}
                        className="btn-primary py-1.5 text-xs"
                      >
                        Save &amp; Confirm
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
                )}

                {!isEditing && (
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                    <button
                      type="button"
                      onClick={() => updateHiddenSkill(item.id, 'confirmed')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => updateHiddenSkill(item.id, 'rejected')}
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
    </div>
  );
}
