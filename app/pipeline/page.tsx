import Board, { type BoardLead } from '@/components/Board';
import { agentById } from '@/lib/domain';
import { readState } from '@/lib/store';
import { allLeads } from '@/lib/view';

export const dynamic = 'force-dynamic';

export default async function PipelinePage() {
  const state = await readState();
  const leads: BoardLead[] = allLeads(state).map((l) => ({
    id: l.id,
    name: l.name,
    source: l.source,
    score: l.score,
    category: l.category,
    readiness: l.readiness,
    stage: l.stage,
    agentName: agentById(l.agentId).name,
    visitor: l.visitor,
  }));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Pipeline</h1>
          <p className="mt-1 text-slate-600">
            Showing {state.leads.length > 0 ? `your ${state.leads.length} lead${state.leads.length === 1 ? '' : 's'} plus` : ''} 8 seeded leads. Drag a card
            between columns, or use its arrow buttons on mobile.
          </p>
        </div>
      </div>
      <Board leads={leads} />
    </div>
  );
}
