import { CheckCircle2, Info, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export function DemoBanner() {
  const { isDemoMode, backendStatus } = useApp();

  if (!isDemoMode && backendStatus.geminiConfigured) {
    return null;
  }

  if (!isDemoMode && !backendStatus.geminiConfigured) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-200/70 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-cyan-50/60 px-4 py-2 text-xs text-blue-950 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </span>
          <span>
            <strong className="font-semibold">Live Backend Connected:</strong> FastAPI PDF/DOCX parsing &amp; HITL verification active. Add <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-800 ring-1 ring-blue-200/70">GEMINI_API_KEY</code> to enable Gemini AI mode.
          </span>
        </div>
        <Link
          to="/settings"
          className="inline-flex items-center gap-1 font-semibold text-blue-800 transition-colors hover:text-blue-950"
        >
          Settings
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 bg-gradient-to-r from-amber-50 via-orange-50/50 to-amber-50 px-4 py-2 text-xs text-amber-950 sm:px-6">
      <div className="flex items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Info className="h-3.5 w-3.5" />
        </span>
        <span>
          <strong className="font-semibold">DEMO MODE:</strong> Showing sample career intelligence data because the FastAPI backend is not reachable at{' '}
          <code className="rounded bg-white/90 px-1.5 py-0.5 font-mono text-[11px] text-amber-900 ring-1 ring-amber-200/70">
            {backendStatus.url}
          </code>
          .
        </span>
      </div>
      <Link
        to="/settings"
        className="inline-flex items-center gap-1 font-semibold text-amber-900 transition-colors hover:text-amber-950"
      >
        Connection details
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
