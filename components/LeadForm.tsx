'use client';
import Link from 'next/link';
import { useState } from 'react';
import { saveLead } from '@/app/actions';
import { BYOK_HINT, loadByok, SHARED_PROGRESS } from '@/lib/byok';
import { cap, routeAgent, SOURCES, type QualifiedBy, type Qualification } from '@/lib/domain';
import { generateWithKey } from '@/lib/llm';
import { buildQualifyPrompt, mockQualifyText, parseQualification, rulesQualify, SAMPLE_LEADS, type LeadInput } from '@/lib/qualify';
import { ReadinessPill, ScoreRing, SourceBadge } from './Badges';

interface Outcome {
  input: LeadInput;
  result: Qualification;
  by: QualifiedBy;
  id?: string;
  hint?: boolean;
  notice?: string;
}

async function qualify(input: LeadInput): Promise<Omit<Outcome, 'input'>> {
  const cfg = loadByok();
  if (cfg) {
    let notice: string | undefined;
    try {
      const text = await generateWithKey(cfg, buildQualifyPrompt(input), () => mockQualifyText(input));
      const ai = parseQualification(text);
      if (ai) return { result: ai, by: 'ai' };
      notice = 'The model’s answer failed schema validation, so the rules scorer was used.';
    } catch (e) {
      notice = `Your ${cfg.provider} key returned an error (${e instanceof Error ? e.message.slice(0, 120) : 'unknown'}), so the rules scorer was used.`;
    }
    return { result: rulesQualify(input), by: 'rules', notice };
  }
  try {
    const res = await fetch('/api/qualify', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { result: Qualification; by: QualifiedBy; hint?: boolean; notice?: string };
    return data;
  } catch {
    return { result: rulesQualify(input), by: 'rules', notice: 'The qualification service was unreachable, so the rules scorer ran in your browser.' };
  }
}

export default function LeadForm() {
  const [name, setName] = useState('');
  const [source, setSource] = useState<string>(SOURCES[0]);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState<null | 'key' | 'shared'>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const input = { name: name.trim(), source, message: message.trim() };
    if (!input.name) return setError('Add the lead’s name.');
    if (input.message.length < 5) return setError('Add the lead’s message so there is something to qualify.');
    setPending(loadByok() ? 'key' : 'shared');
    setOutcome(null);
    try {
      const q = await qualify(input);
      const saved = await saveLead({ ...input, result: q.result, by: q.by });
      setOutcome({ input, ...q, id: saved.ok ? saved.id : undefined, notice: saved.ok ? q.notice : saved.error });
    } catch {
      setError('Something went wrong saving the lead. Please try again.');
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <form onSubmit={onSubmit} className="card space-y-4 p-5">
        <div>
          <span className="label">Try a sample lead</span>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_LEADS.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setName(s.name);
                  setSource(s.source);
                  setMessage(s.message);
                }}
                className="rounded-full border border-bayou-100 bg-bayou-50 px-3 py-1.5 text-left text-xs font-medium text-bayou-700 hover:border-bayou-500"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="lead-name" className="label">Name</label>
            <input id="lead-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. Jasmine Landry" />
          </div>
          <div>
            <label htmlFor="lead-source" className="label">Source</label>
            <select id="lead-source" className="input" value={source} onChange={(e) => setSource(e.target.value)}>
              {SOURCES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="lead-message" className="label">Message</label>
          <textarea id="lead-message" className="input min-h-28" value={message} onChange={(e) => setMessage(e.target.value)} maxLength={600} placeholder="What did the lead write?" />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" className="btn-primary w-full sm:w-auto" disabled={pending !== null}>
          {pending ? 'Qualifying…' : 'Qualify lead'}
        </button>
        {pending === 'shared' && (
          <p role="status" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            <span className="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-amber-600 border-t-transparent align-middle" />
            {SHARED_PROGRESS}
          </p>
        )}
      </form>

      <div>
        {outcome ? (
          <ResultCard outcome={outcome} />
        ) : (
          <div className="card grid h-full min-h-48 place-items-center p-6 text-center text-sm text-slate-500">
            The qualification result appears here: score, category, readiness, assigned agent and the reason.
          </div>
        )}
      </div>
    </div>
  );
}

function ResultCard({ outcome }: { outcome: Outcome }) {
  const { result, by, input } = outcome;
  const agent = routeAgent(result.category);
  return (
    <div data-testid="result-card" className="card space-y-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-wide text-slate-500">Qualified lead</div>
          <div className="text-lg font-bold">{input.name}</div>
          <div className="text-xs text-slate-500">via {input.source}</div>
        </div>
        <SourceBadge by={by} testId="qualified-by" />
      </div>
      <div className="flex items-center gap-5">
        <ScoreRing score={result.score} />
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
          <dt className="text-slate-500">Category</dt>
          <dd data-testid="category" className="font-semibold">{cap(result.category)}</dd>
          <dt className="text-slate-500">Readiness</dt>
          <dd><ReadinessPill readiness={result.readiness} testId="readiness" /></dd>
          <dt className="text-slate-500">Agent</dt>
          <dd data-testid="agent" className="font-semibold">
            {agent.name}
            <span className="block text-xs font-normal text-slate-500">{agent.title}</span>
          </dd>
        </dl>
      </div>
      <p data-testid="reason" className="rounded-lg bg-slate-50 p-3 text-sm">{result.reason}</p>
      {outcome.hint && <p className="text-sm text-amber-800">{BYOK_HINT}</p>}
      {outcome.notice && <p className="text-xs text-slate-500">{outcome.notice}</p>}
      {outcome.id && (
        <div className="flex flex-wrap gap-2">
          <Link href="/pipeline" className="btn-primary">Open pipeline →</Link>
          <Link href={`/pipeline/${outcome.id}`} className="btn-ghost">Lead detail</Link>
        </div>
      )}
    </div>
  );
}
