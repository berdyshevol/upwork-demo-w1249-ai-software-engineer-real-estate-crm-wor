// The author's shared AI endpoint: an async job queue, used only when the visitor has no
// key. Server-only. It carries no credential — the endpoint adds its own. If DEMO_LLM_URL
// is not set (a self-deployed clone), the fallback is simply off.
import 'server-only';

export type SharedResult =
  | { ok: true; text: string }
  | { ok: false; kind: 'off' | 'rate_limited' | 'timeout' | 'error'; message: string };

const POLL_MS = 2_000;
const MAX_WAIT_MS = 170_000; // under the route's maxDuration

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function askShared(prompt: string): Promise<SharedResult> {
  const base = process.env.DEMO_LLM_URL;
  if (!base) return { ok: false, kind: 'off', message: 'Shared AI is not configured on this deployment.' };
  try {
    const created = await fetch(base, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ prompt, profile: 'simple' }),
      cache: 'no-store',
    });
    if (created.status === 429) {
      return { ok: false, kind: 'rate_limited', message: 'The shared AI is busy right now. Try again in a minute, or add your own key in Settings.' };
    }
    if (!created.ok) return { ok: false, kind: 'error', message: `Shared AI refused the request (HTTP ${created.status}).` };
    const { id } = (await created.json()) as { id?: number | string };
    if (id === undefined || id === null) return { ok: false, kind: 'error', message: 'Shared AI returned no job id.' };

    const deadline = Date.now() + MAX_WAIT_MS;
    while (Date.now() < deadline) {
      await sleep(POLL_MS);
      const res = await fetch(`${base}/${id}`, { cache: 'no-store' });
      if (res.status === 429) continue;
      if (!res.ok) return { ok: false, kind: 'error', message: `Shared AI job check failed (HTTP ${res.status}).` };
      const job = (await res.json()) as { status?: string; response?: string; error?: string };
      if (job.status === 'running' || job.status === 'queued' || job.status === 'pending') continue;
      if (job.status === 'done' && typeof job.response === 'string') return { ok: true, text: job.response };
      return { ok: false, kind: 'error', message: job.error || 'Shared AI job failed.' };
    }
    return { ok: false, kind: 'timeout', message: 'The shared AI took longer than 3 minutes, so the fallback was used. Add your own key in Settings for instant replies.' };
  } catch {
    return { ok: false, kind: 'error', message: 'Could not reach the shared AI.' };
  }
}
