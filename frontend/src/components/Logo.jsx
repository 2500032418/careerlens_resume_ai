import { Sparkles } from 'lucide-react';

export function Logo({ dark = false, size = 'md' }) {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex ${iconBox} items-center justify-center bg-gradient-to-br from-brand-blue via-brand-violet to-brand-cyan text-white shadow-sm`}
      >
        <Sparkles className={size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'} />
      </div>
      <span
        className={`font-display ${textSize} font-bold tracking-tight ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        CareerLens <span className={dark ? 'text-brand-cyan' : 'text-brand-blue'}>AI</span>
      </span>
    </div>
  );
}
