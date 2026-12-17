// No-key path for follow-up drafts: shared AI queue, else a templated message.
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { buildFollowUpPrompt, cleanFollowUp, templateFollowUp } from '@/lib/followup';
import { askShared } from '@/lib/shared-llm';
import { readState } from '@/lib/store';
import { findLead } from '@/lib/view';

export const dynamic = 'force-dynamic';
export const maxDuration = 200;

export async function POST(req: Request) {
  const body = z.object({ leadId: z.string().max(12) }).safeParse(await req.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: 'leadId is required.' }, { status: 400 });
  const lead = findLead(await readState(), body.data.leadId);
  if (!lead) return NextResponse.json({ error: 'Lead not found. It may have been cleared by Reset demo.' }, { status: 404 });

  const shared = await askShared(buildFollowUpPrompt(lead));
  const text = shared.ok ? cleanFollowUp(shared.text) : null;
  if (text) return NextResponse.json({ text, by: 'ai' });
  return NextResponse.json({
    text: templateFollowUp(lead),
    by: 'template',
    hint: !shared.ok && shared.kind === 'off',
    notice: shared.ok ? 'The AI draft was unusable, so the template was used.' : shared.kind === 'off' ? undefined : shared.message,
  });
}
