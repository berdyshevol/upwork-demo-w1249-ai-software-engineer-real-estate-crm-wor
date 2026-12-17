import Link from 'next/link';
import Checklist from '@/components/Checklist';
import { agentById } from '@/lib/domain';
import { TRANSACTION } from '@/lib/seed';
import { readState } from '@/lib/store';
import { transactionView } from '@/lib/view';

export const dynamic = 'force-dynamic';

const countdown = (days: number) =>
  days < 0 ? `${-days} day${days === -1 ? '' : 's'} overdue` : days === 0 ? 'Due today' : `Due in ${days} day${days === 1 ? '' : 's'}`;

export default async function TransactionPage() {
  const state = await readState();
  const tx = transactionView(state);
  const agent = agentById(TRANSACTION.agentId);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-bayou-600">Under contract · {TRANSACTION.id}</p>
        <h1 className="text-2xl font-bold">{TRANSACTION.address}</h1>
        <p className="mt-1 text-slate-600">
          Buyer <Link className="text-bayou-700 underline" href={`/pipeline/${TRANSACTION.leadId}`}>{TRANSACTION.buyer}</Link> · ${TRANSACTION.price.toLocaleString('en-US')} · {agent.name}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="card p-5 lg:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-semibold">Document checklist</h2>
            <p data-testid="doc-progress" className="text-sm font-semibold text-slate-700">
              {tx.received} of {tx.docs.length} documents received ({tx.pct}%)
            </p>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={tx.pct} aria-valuemin={0} aria-valuemax={100} aria-label="Documents received">
            <div className="h-full rounded-full bg-bayou-500 transition-all" style={{ width: `${tx.pct}%` }} />
          </div>
          <Checklist docs={tx.docs} />
        </section>

        <section className="card p-5">
          <h2 className="font-semibold">Reminders</h2>
          <p className="text-xs text-slate-500">Built from open deadlines and missing documents.</p>
          <ul data-testid="reminders" className="mt-3 space-y-2 text-sm">
            {tx.reminders.map((r) => (
              <li key={r.key} className={`rounded-lg px-3 py-2 ${r.urgent ? 'bg-clay-100 font-semibold text-clay-600' : r.key.startsWith('doc-') ? 'bg-amber-50 text-amber-900' : 'bg-slate-50'}`}>
                {r.text}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card p-5">
        <h2 className="font-semibold">Deadlines</h2>
        <p className="text-xs text-slate-500">Counted from today. Anything due within 3 days or overdue is highlighted.</p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-4">
          {tx.deadlines.map((d) => (
            <li
              key={d.type}
              data-testid={`deadline-${d.type}`}
              data-urgent={d.urgent ? 'true' : 'false'}
              className={`rounded-lg border p-3 ${d.urgent ? 'border-clay-500 bg-clay-100' : 'border-slate-200 bg-white'}`}
            >
              <div className="text-sm font-semibold">{d.label}</div>
              <div className="text-xs text-slate-500">{d.date}</div>
              <div className={`mt-1 text-sm ${d.urgent ? 'font-bold text-clay-600' : 'text-slate-700'}`}>{countdown(d.days)}</div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
