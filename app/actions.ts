'use server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { STAGES, routeAgent, type Stage } from '@/lib/domain';
import { LeadInputSchema, QualificationSchema } from '@/lib/qualify';
import { SEED_LEADS, TRANSACTION } from '@/lib/seed';
import { clearState, readState, writeState } from '@/lib/store';

const SaveLeadSchema = LeadInputSchema.extend({
  result: QualificationSchema,
  by: z.enum(['ai', 'rules']),
});

export async function saveLead(input: unknown): Promise<{ ok: true; id: string; agentName: string } | { ok: false; error: string }> {
  const parsed = SaveLeadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'That lead could not be saved — check the name and message.' };
  const { name, source, message, result, by } = parsed.data;
  const state = await readState();
  const id = `V-${state.n}`;
  state.leads.push({
    id,
    name,
    source,
    message: message.slice(0, 220),
    score: result.score,
    category: result.category,
    readiness: result.readiness,
    reason: result.reason.slice(0, 200),
    by,
    at: new Date().toISOString(),
  });
  state.n += 1;
  await writeState(state);
  revalidatePath('/pipeline');
  return { ok: true, id, agentName: routeAgent(result.category).name };
}

export async function moveLead(id: string, to: Stage): Promise<void> {
  if (!STAGES.includes(to)) return;
  const state = await readState();
  const seed = SEED_LEADS.find((l) => l.id === id);
  const visitor = state.leads.find((l) => l.id === id);
  if (!seed && !visitor) return;
  const from: Stage = state.stages[id] ?? seed?.stage ?? 'New';
  if (from === to) return;
  state.stages[id] = to;
  state.events.push({ l: id, f: from, t: to, at: new Date().toISOString() });
  await writeState(state);
  revalidatePath('/pipeline');
  revalidatePath(`/pipeline/${id}`);
}

export async function toggleDoc(id: string, received: boolean): Promise<void> {
  const seed = TRANSACTION.docs.find((d) => d.id === id);
  if (!seed) return;
  const state = await readState();
  if (seed.received === received) delete state.docs[id];
  else state.docs[id] = received;
  await writeState(state);
  revalidatePath('/transaction');
}

export async function resetDemo(): Promise<void> {
  await clearState();
  revalidatePath('/', 'layout');
}
