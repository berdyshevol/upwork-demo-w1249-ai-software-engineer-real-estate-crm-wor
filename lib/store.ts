// Visitor state lives in a signed, size-capped cookie — never in server memory
// (.claude/adr/0001). The server merges it with the read-only seed on every request.
import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { CATEGORIES, READINESS, STAGES } from './domain';

const COOKIE = 'bayou-demo';
// The signature stops casual hand-editing of the cookie; it guards nothing secret.
// Each visitor only ever sees their own sandbox.
const SIGNING_SALT = process.env.DEMO_STATE_SECRET || 'bayou-realty-desk-demo-state-v1';
export const MAX_VISITOR_LEADS = 10;
const MAX_EVENTS = 30;
const MAX_COOKIE_BYTES = 3800;

const VisitorLead = z.object({
  id: z.string().max(12),
  name: z.string().max(60),
  source: z.string().max(30),
  message: z.string().max(220),
  score: z.number().int().min(0).max(100),
  category: z.enum(CATEGORIES),
  readiness: z.enum(READINESS),
  reason: z.string().max(200),
  by: z.enum(['ai', 'rules']),
  at: z.string().max(30),
});
export type VisitorLead = z.infer<typeof VisitorLead>;

const StageEvent = z.object({ l: z.string(), f: z.enum(STAGES), t: z.enum(STAGES), at: z.string() });
export type StageEvent = z.infer<typeof StageEvent>;

const StateSchema = z.object({
  leads: z.array(VisitorLead).default([]),
  stages: z.record(z.string(), z.enum(STAGES)).default({}),
  events: z.array(StageEvent).default([]),
  docs: z.record(z.string(), z.boolean()).default({}),
  n: z.number().int().default(1),
});
export type VisitorState = z.infer<typeof StateSchema>;

export const emptyState = (): VisitorState => ({ leads: [], stages: {}, events: [], docs: {}, n: 1 });

const sign = (payload: string) => createHmac('sha256', SIGNING_SALT).update(payload).digest('base64url').slice(0, 22);

function encode(state: VisitorState): string {
  // Deflate first: ten similar leads compress well, which keeps the cookie under 4 KB.
  const payload = deflateRawSync(Buffer.from(JSON.stringify(state))).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function decode(raw: string | undefined): VisitorState {
  if (!raw) return emptyState();
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return emptyState();
  const expected = sign(payload);
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return emptyState();
  try {
    const parsed = StateSchema.safeParse(JSON.parse(inflateRawSync(Buffer.from(payload, 'base64url')).toString('utf8')));
    return parsed.success ? parsed.data : emptyState();
  } catch {
    return emptyState();
  }
}

/** Drop the oldest visitor data until the cookie fits under the browser's 4 KB limit. */
export function fit(state: VisitorState): { state: VisitorState; value: string } {
  const s: VisitorState = {
    ...state,
    leads: state.leads.slice(-MAX_VISITOR_LEADS),
    events: state.events.slice(-MAX_EVENTS),
  };
  const prune = () => {
    const ids = new Set(s.leads.map((l) => l.id));
    s.stages = Object.fromEntries(Object.entries(s.stages).filter(([id]) => !id.startsWith('V-') || ids.has(id)));
    s.events = s.events.filter((e) => !e.l.startsWith('V-') || ids.has(e.l));
  };
  prune();
  let value = encode(s);
  while (value.length > MAX_COOKIE_BYTES && (s.leads.length > 0 || s.events.length > 0)) {
    if (s.events.length > 10 || s.leads.length === 0) s.events = s.events.slice(1);
    else s.leads = s.leads.slice(1);
    prune();
    value = encode(s);
  }
  return { state: s, value };
}

/** Safe in any server component, action or route. Never throws on a bad cookie. */
export async function readState(): Promise<VisitorState> {
  return decode((await cookies()).get(COOKIE)?.value);
}

/** ONLY from a server action or route handler. */
export async function writeState(next: VisitorState): Promise<void> {
  const { value } = fit(next);
  (await cookies()).set(COOKIE, value, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearState(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
