import { cap, type Readiness } from '@/lib/domain';

const READY: Record<Readiness, string> = {
  hot: 'bg-clay-100 text-clay-600',
  warm: 'bg-amber-100 text-amber-800',
  cold: 'bg-sky-100 text-sky-800',
};

export function ReadinessPill({ readiness, testId }: { readiness: Readiness; testId?: string }) {
  return (
    <span data-testid={testId} className={`pill ${READY[readiness]}`}>
      {cap(readiness)}
    </span>
  );
}

export function SourceBadge({ by, testId }: { by: 'ai' | 'rules' | 'template'; testId?: string }) {
  const label = by === 'ai' ? 'AI' : by === 'rules' ? 'Rules fallback' : 'Template';
  const cls = by === 'ai' ? 'bg-bayou-100 text-bayou-700' : 'bg-slate-200 text-slate-700';
  return (
    <span data-testid={testId} className={`pill ${cls}`}>
      {label}
    </span>
  );
}

export function ScoreRing({ score }: { score: number }) {
  const color = score >= 75 ? 'text-clay-500' : score >= 50 ? 'text-amber-500' : 'text-sky-500';
  return (
    <div className="relative grid h-20 w-20 shrink-0 place-items-center">
      <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e2e8f0" strokeWidth="3" />
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${(score / 100) * 97.4} 97.4`} strokeLinecap="round" className={color} />
      </svg>
      <span data-testid="score" className="text-2xl font-bold">
        {score}
      </span>
    </div>
  );
}
