// Merge read-only seed with the visitor's cookie into what pages render.
import 'server-only';
import { cap, routeAgent, type Interaction, type Lead } from './domain';
import { SEED_INTERACTIONS, SEED_LEADS, TRANSACTION } from './seed';
import type { VisitorLead, VisitorState } from './store';

export function visitorLeadToLead(v: VisitorLead, state: VisitorState): Lead {
  return {
    id: v.id,
    name: v.name,
    source: v.source,
    message: v.message,
    score: v.score,
    category: v.category,
    readiness: v.readiness,
    reason: v.reason,
    agentId: routeAgent(v.category).id,
    stage: state.stages[v.id] ?? 'New',
    qualifiedBy: v.by,
    createdAt: v.at,
    visitor: true,
  };
}

export function allLeads(state: VisitorState): Lead[] {
  const seeded = SEED_LEADS.map((l) => ({ ...l, stage: state.stages[l.id] ?? l.stage }));
  const visitor = state.leads.map((v) => visitorLeadToLead(v, state)).reverse();
  return [...visitor, ...seeded];
}

export function findLead(state: VisitorState, id: string): Lead | undefined {
  return allLeads(state).find((l) => l.id === id);
}

/** Newest first: seeded history, derived capture/qualification entries, visitor stage moves. */
export function timeline(state: VisitorState, lead: Lead): Interaction[] {
  const items: Interaction[] = [
    { leadId: lead.id, type: 'created', text: `Lead captured via ${lead.source}.`, at: lead.createdAt },
    {
      leadId: lead.id,
      type: 'qualified',
      text: `Qualified by ${lead.qualifiedBy === 'ai' ? 'AI' : 'rules fallback'}: score ${lead.score}, ${cap(lead.readiness)} ${lead.category}, routed to ${routeAgent(lead.category).name}.`,
      at: new Date(new Date(lead.createdAt).getTime() + 60_000).toISOString(),
    },
    ...SEED_INTERACTIONS.filter((i) => i.leadId === lead.id),
    ...state.events
      .filter((e) => e.l === lead.id)
      .map((e): Interaction => ({ leadId: lead.id, type: 'stage', text: `Stage changed: ${e.f} → ${e.t}`, at: e.at })),
  ];
  return items.sort((a, b) => b.at.localeCompare(a.at));
}

export interface DeadlineView {
  type: string;
  label: string;
  date: string;
  days: number;
  urgent: boolean;
}

export function transactionView(state: VisitorState) {
  const docs = TRANSACTION.docs.map((d) => ({ ...d, received: state.docs[d.id] ?? d.received }));
  const received = docs.filter((d) => d.received).length;
  const pct = Math.round((received / docs.length) * 100);
  const today = new Date();
  today.setUTCHours(12, 0, 0, 0);
  const deadlines: DeadlineView[] = TRANSACTION.deadlines.map((d) => {
    const date = new Date(today.getTime() + d.offsetDays * 86_400_000);
    return {
      type: d.type,
      label: d.label,
      date: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' }),
      days: d.offsetDays,
      urgent: d.offsetDays <= 3,
    };
  });
  const reminders = [
    ...deadlines.map((d) => ({
      key: `deadline-${d.type}`,
      text: d.days < 0 ? `${d.label} overdue by ${-d.days} day${d.days === -1 ? '' : 's'}` : d.days === 0 ? `${d.label} due today` : `${d.label} in ${d.days} day${d.days === 1 ? '' : 's'}`,
      urgent: d.urgent,
      days: d.days,
    })),
    ...docs
      .filter((d) => !d.received)
      .map((d) => ({ key: `doc-${d.id}`, text: `Missing: ${d.label}`, urgent: false, days: 999 })),
  ].sort((a, b) => a.days - b.days);
  return { docs, received, pct, deadlines, reminders };
}
