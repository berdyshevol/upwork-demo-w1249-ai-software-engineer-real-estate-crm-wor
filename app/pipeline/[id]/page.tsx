import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ReadinessPill, SourceBadge } from '@/components/Badges';
import FollowUp from '@/components/FollowUp';
import { agentById, cap } from '@/lib/domain';
import { readState } from '@/lib/store';
import { findLead, timeline } from '@/lib/view';

export const dynamic = 'force-dynamic';

const fmt = (iso: string) =>
  new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });

const ICON: Record<string, string> = { call: '📞', email: '✉️', text: '💬', showing: '🏠', note: '📝', stage: '➜', created: '＋', qualified: '★' };

export default async function LeadDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const state = await readState();
  const lead = findLead(state, id);
  if (!lead) notFound();
  const agent = agentById(lead.agentId);
  const items = timeline(state, lead);

  return (
    <div className="space-y-5">
      <Link href="/pipeline" className="text-sm text-bayou-700 hover:underline">← Pipeline</Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{lead.name}</h1>
        <span data-testid="lead-stage" className="pill bg-ink text-white">{lead.stage}</span>
        {lead.visitor && <span className="pill bg-bayou-100 text-bayou-700">Added by you</span>}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-5">
          <section className="card p-5">
            <h2 className="font-semibold">Contact</h2>
            <dl className="mt-3 grid grid-cols-[7rem_1fr] gap-y-1.5 text-sm">
              <dt className="text-slate-500">Source</dt><dd>{lead.source}</dd>
              <dt className="text-slate-500">Email</dt><dd>{lead.email ?? <span className="text-slate-400">Not captured by the demo form</span>}</dd>
              <dt className="text-slate-500">Phone</dt><dd>{lead.phone ?? <span className="text-slate-400">Not captured by the demo form</span>}</dd>
              <dt className="text-slate-500">Agent</dt><dd>{agent.name} <span className="text-slate-500">· {agent.title}</span></dd>
            </dl>
            <blockquote className="mt-4 rounded-lg bg-slate-50 p-3 text-sm italic text-slate-700">“{lead.message}”</blockquote>
          </section>

          <section className="card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Qualification</h2>
              <SourceBadge by={lead.qualifiedBy} />
            </div>
            <div className="mt-3 flex items-center gap-4">
              <div className="text-4xl font-bold">{lead.score}</div>
              <div className="space-y-1 text-sm">
                <div><ReadinessPill readiness={lead.readiness} /> <span className="ml-1 font-semibold">{cap(lead.category)}</span></div>
                <p className="text-slate-600">{lead.reason}</p>
              </div>
            </div>
          </section>

          <FollowUp leadId={lead.id} lead={{ name: lead.name, source: lead.source, message: lead.message, category: lead.category, readiness: lead.readiness, stage: lead.stage, agentId: lead.agentId }} />
        </div>

        <section className="card p-5">
          <h2 className="font-semibold">Timeline</h2>
          <ol data-testid="timeline" className="mt-4 space-y-4 border-l-2 border-slate-200 pl-5">
            {items.map((it, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[1.95rem] grid h-6 w-6 place-items-center rounded-full border border-slate-200 bg-white text-xs">{ICON[it.type] ?? '•'}</span>
                <div className={`text-sm ${it.type === 'stage' ? 'font-semibold' : ''}`}>{it.text}</div>
                <div className="text-xs text-slate-500">{fmt(it.at)}</div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
