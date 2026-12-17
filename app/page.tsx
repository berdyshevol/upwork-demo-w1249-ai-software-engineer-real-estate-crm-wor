import Link from 'next/link';

const PILLARS = [
  {
    title: 'AI lead qualification',
    href: '/leads',
    body: 'Paste an inquiry or pick a sample. The model scores it 0–100, labels it buyer, seller, renter or investor, rates readiness and routes it to the right agent. Its output is schema-checked; if it fails, a keyword scorer takes over and says so.',
  },
  {
    title: 'CRM pipeline',
    href: '/pipeline',
    body: 'New → Contacted → Showing → Under Contract → Closed. Drag cards on desktop or tap to move them on mobile. Every move is logged on the lead’s timeline, and a follow-up text is one click away.',
  },
  {
    title: 'Transaction coordination',
    href: '/transaction',
    body: 'One live deal with a document checklist, progress bar, deadline timeline that counts down from today, and reminders built from what is due and what is missing.',
  },
];

export default function Home() {
  return (
    <div className="space-y-10">
      <section className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-bayou-600">5-minute walkthrough · no login</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">From first inquiry to closing day, in one desk.</h1>
        <p className="mt-4 text-lg text-slate-600">
          Bayou Realty is a fictional New Orleans brokerage with three agents, eight leads and one deal in escrow. Qualify a
          new lead with AI, push it through the pipeline, then keep a contract on track. Built with Next.js, TypeScript,
          Zod and the Vercel AI SDK.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/leads" className="btn-primary px-5 py-2.5 text-base">
            Start with a lead →
          </Link>
          <Link href="/transaction" className="btn-ghost px-5 py-2.5 text-base">
            See the deal in escrow
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {PILLARS.map((p, i) => (
          <Link key={p.href} href={p.href} className="card group p-5 transition hover:border-bayou-500">
            <span className="text-sm font-semibold text-clay-500">0{i + 1}</span>
            <h2 className="mt-1 text-lg font-bold group-hover:text-bayou-700">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.body}</p>
          </Link>
        ))}
      </section>

      <section className="card p-5 text-sm text-slate-600">
        <h2 className="font-semibold text-ink">How the AI is wired</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            <strong>Your own key (fastest):</strong> pick Anthropic, OpenAI or Google in{' '}
            <Link className="text-bayou-700 underline" href="/settings">
              Settings
            </Link>
            . Calls go straight from your browser to the provider; the key never touches this server.
          </li>
          <li>
            <strong>No key:</strong> requests run on the author’s shared key through a queue — real answers, but slow.
          </li>
          <li>
            <strong>Always:</strong> if the AI is unavailable or returns something off-schema, a deterministic rules scorer
            answers instead and the result is labeled “Rules fallback”.
          </li>
        </ul>
      </section>
    </div>
  );
}
