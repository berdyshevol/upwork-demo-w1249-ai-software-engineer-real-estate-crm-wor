# Bayou Realty Desk: AI Lead-to-Close Demo

## Live demo

https://upwork-demo-w1249-ai-software-engin.vercel.app


A 5-minute, no-login walkthrough of three real-estate SaaS pillars, run on synthetic data for a
fictional New Orleans brokerage (3 agents, 8 leads, 1 deal in escrow):

1. **AI lead qualification** (`/leads`): a lead form with three one-click samples. Each lead gets a
   0–100 score, a category (buyer / seller / renter / investor), a readiness level (hot / warm / cold),
   a one-line reason and an agent chosen by fixed specialty. The model's output is validated with Zod.
   If the AI is unavailable or its answer fails the schema, a deterministic keyword scorer answers and
   the result is labeled **Rules fallback** instead of **AI**.
2. **CRM pipeline** (`/pipeline`, `/pipeline/[id]`): a kanban board (New → Contacted → Showing →
   Under Contract → Closed). Drag cards on desktop or use the arrow buttons on mobile. Every stage change
   is added to the lead's timeline. The detail page drafts a follow-up text you can copy.
3. **Transaction coordination** (`/transaction`): a document checklist with a progress bar, a deadline
   timeline counted from today (anything due within 3 days or overdue is highlighted), and reminders
   built from open deadlines and missing documents.

**Reset demo** in the header clears everything you changed.

## How state is kept

Seed data is read-only code (`lib/seed.ts`). Everything a visitor does (new leads, stage moves, timeline
entries, document toggles) goes into one signed, compressed, httpOnly cookie that holds at most 10 visitor
leads, dropping the oldest first. The server merges that cookie with the seed on every request. Nothing is
kept in server memory, because serverless instances don't share it. Each browser gets its own sandbox.

## AI: bring your own key

- **Settings** (`/settings`): choose Anthropic, OpenAI or Google, paste a key and pick a model. The key is
  stored only in your browser's `localStorage` (`byok`). Calls go straight from the browser to the provider
  through the Vercel AI SDK, so the key never reaches this server.
- **No key:** `/api/qualify` and `/api/follow-up` send the prompt to the author's shared endpoint
  (`DEMO_LLM_URL`, a slow job queue that holds no credential in this repo). If that variable is not set,
  the shared path is off and the rules scorer and templated follow-up answer instead.
- The demo itself holds no provider key.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

Optional: `DEMO_LLM_URL=<shared endpoint> pnpm dev` turns on the shared no-key AI path.

## Tests

Playwright acceptance tests, one or more per acceptance criterion, run against `pnpm dev`. They use a
mock provider (`localStorage.byok = {"provider":"mock",…}`) and run with `DEMO_LLM_URL` unset, so no real
key is needed and no shared job is queued.

```bash
pnpm exec playwright install chromium
pnpm test                 # or PORT=3100 pnpm test if port 3000 is busy
```

## Stack

Next.js (App Router, server actions, route handlers) · TypeScript · Tailwind · Zod · Vercel AI SDK
(`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`).
