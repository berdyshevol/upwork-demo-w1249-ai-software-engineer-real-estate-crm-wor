'use client';
import { useState } from 'react';
import { BYOK_HINT, loadByok, SHARED_PROGRESS } from '@/lib/byok';
import { buildFollowUpPrompt, cleanFollowUp, mockFollowUpText, templateFollowUp, type FollowUpLead } from '@/lib/followup';
import { generateWithKey } from '@/lib/llm';
import { SourceBadge } from './Badges';

interface Draft {
  text: string;
  by: 'ai' | 'template';
  hint?: boolean;
  notice?: string;
}

export default function FollowUp({ leadId, lead }: { leadId: string; lead: FollowUpLead }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [pending, setPending] = useState<null | 'key' | 'shared'>(null);
  const [copied, setCopied] = useState(false);

  async function generate() {
    const cfg = loadByok();
    setPending(cfg ? 'key' : 'shared');
    setCopied(false);
    try {
      if (cfg) {
        try {
          const text = cleanFollowUp(await generateWithKey(cfg, buildFollowUpPrompt(lead), () => mockFollowUpText(lead)));
          setDraft(text ? { text, by: 'ai' } : { text: templateFollowUp(lead), by: 'template', notice: 'The model’s draft was unusable, so the template was used.' });
        } catch (e) {
          setDraft({ text: templateFollowUp(lead), by: 'template', notice: `Your ${cfg.provider} key returned an error (${e instanceof Error ? e.message.slice(0, 120) : 'unknown'}).` });
        }
        return;
      }
      const res = await fetch('/api/follow-up', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ leadId }) });
      if (!res.ok) throw new Error(String(res.status));
      setDraft((await res.json()) as Draft);
    } catch {
      setDraft({ text: templateFollowUp(lead), by: 'template', notice: 'The draft service was unreachable, so the template was used.' });
    } finally {
      setPending(null);
    }
  }

  async function copy() {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft.text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = draft.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">Follow-up</h2>
        {draft && <SourceBadge by={draft.by} testId="follow-up-by" />}
      </div>
      <p className="mt-1 text-sm text-slate-600">A text message in the assigned agent’s voice, based on what the lead wrote.</p>
      <button type="button" onClick={generate} disabled={pending !== null} className="btn-primary mt-3">
        {pending ? 'Drafting…' : draft ? 'Redraft follow-up' : 'Draft follow-up'}
      </button>
      {pending === 'shared' && (
        <p role="status" className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{SHARED_PROGRESS}</p>
      )}
      {draft && (
        <div className="mt-4 space-y-2">
          <p data-testid="follow-up-text" className="whitespace-pre-wrap rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">{draft.text}</p>
          <div className="flex items-center gap-3">
            <button type="button" onClick={copy} className="btn-ghost">{copied ? 'Copied' : 'Copy'}</button>
            {draft.notice && <span className="text-xs text-slate-500">{draft.notice}</span>}
          </div>
          {draft.hint && <p className="text-sm text-amber-800">{BYOK_HINT}</p>}
        </div>
      )}
    </section>
  );
}
