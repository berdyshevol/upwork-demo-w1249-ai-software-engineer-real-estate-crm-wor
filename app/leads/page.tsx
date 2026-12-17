import LeadForm from '@/components/LeadForm';
import { AGENTS } from '@/lib/domain';

export default function LeadsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Qualify a new lead</h1>
        <p className="mt-1 text-slate-600">
          Every inquiry gets a score, a category, a readiness level and an agent in seconds — before anyone picks up the phone.
        </p>
      </div>
      <LeadForm />
      <section className="card p-5">
        <h2 className="font-semibold">Routing rules</h2>
        <p className="mt-1 text-sm text-slate-600">Leads are assigned by category to a fixed specialist.</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {AGENTS.map((a) => (
            <li key={a.id} className="rounded-lg bg-slate-50 p-3 text-sm">
              <div className="font-semibold">{a.name}</div>
              <div className="text-slate-500">{a.title}</div>
              <div className="mt-1 text-xs text-slate-600">Gets: {a.specialty.join(', ')} leads</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
