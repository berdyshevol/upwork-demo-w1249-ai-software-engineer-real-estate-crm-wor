// Follow-up drafts: prompt, templated fallback and the test-only mock. Pure.
import { agentById, type Lead } from './domain';

export type FollowUpLead = Pick<Lead, 'name' | 'source' | 'message' | 'category' | 'readiness' | 'stage' | 'agentId'>;

const first = (name: string) => name.trim().split(/\s+/)[0] || name;

export function buildFollowUpPrompt(l: FollowUpLead): string {
  const agent = agentById(l.agentId);
  return [
    `Write a short, warm follow-up text message (max 70 words) from ${agent.name} of Bayou Realty (New Orleans) to a lead.`,
    'Plain text only, no subject line, no placeholders in brackets. Address them by first name and refer to what they asked for. End with one concrete next step.',
    `Lead: ${l.name}. Came in via ${l.source}. Type: ${l.category}, ${l.readiness}. Pipeline stage: ${l.stage}.`,
    `Their message: ${l.message.slice(0, 400)}`,
  ].join('\n');
}

const NEXT: Record<string, string> = {
  buyer: 'Could I set up a showing for you this Thursday or Saturday?',
  seller: 'Could I stop by for 20 minutes this week to walk through a pricing estimate?',
  renter: 'I can send three matching rentals today. What time works for a quick call?',
  investor: 'I can send rent rolls for two properties that fit your numbers. Want them today?',
};

export function templateFollowUp(l: FollowUpLead): string {
  const agent = agentById(l.agentId);
  return `Hi ${first(l.name)}, this is ${agent.name} with Bayou Realty. Thanks for reaching out through ${l.source}. I read your note and I'm on it. ${NEXT[l.category] ?? NEXT.buyer}`;
}

export function mockFollowUpText(l: FollowUpLead): string {
  const agent = agentById(l.agentId);
  return `Hi ${first(l.name)}! ${agent.name.split(' ')[0]} from Bayou Realty here. I pulled a few options that match what you described and blocked time this week to go over them. ${NEXT[l.category] ?? NEXT.buyer}`;
}

/** A model reply is usable if it is non-empty plain text of sane length. */
export function cleanFollowUp(text: string): string | null {
  const t = text.trim().replace(/^```[a-z]*\n?|```$/g, '').trim();
  return t.length >= 20 && t.length <= 1200 ? t : null;
}
