import {
  CheckCircle2,
  AlertTriangle,
  ArrowLeftRight,
  XCircle,
  Sparkles,
  ShieldCheck,
  Clock,
} from 'lucide-react';

const STATUS_MAP = {
  'Strong Match': {
    className: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    icon: CheckCircle2,
  },
  'Partial Match': {
    className: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    icon: AlertTriangle,
  },
  Transferable: {
    className: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    icon: ArrowLeftRight,
  },
  Missing: {
    className: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    icon: XCircle,
  },
  'AI-inferred': {
    className: 'bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200',
    icon: Sparkles,
  },
  Verified: {
    className: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    icon: ShieldCheck,
  },
  Pending: {
    className: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200',
    icon: Clock,
  },
  Rejected: {
    className: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
    icon: XCircle,
  },
  Accepted: {
    className: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    icon: CheckCircle2,
  },
  Edited: {
    className: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    icon: ShieldCheck,
  },
};

export function StatusBadge({ status, label }) {
  const config = STATUS_MAP[status] || STATUS_MAP.Pending;
  const Icon = config.icon;
  return (
    <span className={`badge ${config.className}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{label || status}</span>
    </span>
  );
}
