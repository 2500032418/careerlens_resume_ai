import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2, Search, FilePlus2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function HistoryPage() {
  const { analyses, deleteAnalysis } = useApp();
  const [query, setQuery] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = analyses.filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.jobTitle.toLowerCase().includes(q) ||
      a.company.toLowerCase().includes(q)
    );
  });

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      deleteAnalysis(deleteTarget.id);
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-blue">
            Analysis History
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Previous Resume Analyses
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Revisit past reports, compare match scores, or remove old evaluations.
          </p>
        </div>
        <Link to="/analyze" className="btn-primary shrink-0">
          <FilePlus2 className="h-4 w-4" />
          New Analysis
        </Link>
      </div>

      {/* Search */}
      <div className="card p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by job title or company..."
            className="input-field pl-10"
          />
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="text-sm font-semibold text-slate-800">No matching analyses found</p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search filter or run a new analysis.
          </p>
          <Link to="/analyze" className="btn-primary mt-5">
            Start New Analysis
          </Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Job Title</th>
                  <th className="px-6 py-3.5">Company</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Match Score</th>
                  <th className="px-6 py-3.5">Skill Gaps</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {item.jobTitle}
                    </td>
                    <td className="px-6 py-4 text-slate-600">{item.company}</td>
                    <td className="px-6 py-4 text-slate-500 whitespace-nowrap">
                      {item.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`badge ${
                          item.overallScore >= 80
                            ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                            : item.overallScore >= 65
                            ? 'bg-blue-50 text-brand-blue ring-1 ring-blue-200'
                            : 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                        }`}
                      >
                        {item.overallScore}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {item.skills.missing.length} gaps
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to={`/analysis/${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View Report
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          aria-label={`Delete analysis for ${item.jobTitle}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete analysis record?"
        description={`This will permanently remove the analysis report for "${deleteTarget?.jobTitle}" at ${deleteTarget?.company}.`}
        confirmLabel="Delete Report"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
