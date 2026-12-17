// No-key path for lead qualification: the author's shared AI queue, validated against the
// schema, with the deterministic rules scorer whenever that is off, slow, busy or invalid.
import { NextResponse } from 'next/server';
import { routeAgent } from '@/lib/domain';
import { buildQualifyPrompt, LeadInputSchema, parseQualification, rulesQualify } from '@/lib/qualify';
import { askShared } from '@/lib/shared-llm';

export const dynamic = 'force-dynamic';
export const maxDuration = 200;

export async function POST(req: Request) {
  const body = LeadInputSchema.safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: 'Name, source and message are required.' }, { status: 400 });
  const lead = body.data;

  const shared = await askShared(buildQualifyPrompt(lead));
  if (shared.ok) {
    const ai = parseQualification(shared.text);
    if (ai) return NextResponse.json({ result: ai, by: 'ai', agent: routeAgent(ai.category).name });
  }
  const rules = rulesQualify(lead);
  return NextResponse.json({
    result: rules,
    by: 'rules',
    agent: routeAgent(rules.category).name,
    hint: !shared.ok && shared.kind === 'off',
    notice: shared.ok ? 'The AI answer failed schema validation, so the rules scorer was used.' : shared.kind === 'off' ? undefined : shared.message,
  });
}
