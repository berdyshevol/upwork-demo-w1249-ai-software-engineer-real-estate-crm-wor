'use client';
import { useOptimistic, useTransition } from 'react';
import { toggleDoc } from '@/app/actions';

interface Doc {
  id: string;
  label: string;
  received: boolean;
}

export default function Checklist({ docs }: { docs: Doc[] }) {
  const [optimistic, apply] = useOptimistic(docs, (cur: Doc[], m: { id: string; received: boolean }) =>
    cur.map((d) => (d.id === m.id ? { ...d, received: m.received } : d)),
  );
  const [, start] = useTransition();

  return (
    <ul className="mt-4 divide-y divide-slate-100">
      {optimistic.map((d) => (
        <li key={d.id} className="flex items-center gap-3 py-2.5">
          <input
            id={`doc-${d.id}`}
            type="checkbox"
            className="h-4 w-4 accent-bayou-600"
            checked={d.received}
            onChange={(e) => {
              const received = e.target.checked;
              start(async () => {
                apply({ id: d.id, received });
                await toggleDoc(d.id, received);
              });
            }}
          />
          <label htmlFor={`doc-${d.id}`} className={`flex-1 text-sm ${d.received ? 'text-slate-500 line-through decoration-slate-300' : 'font-medium'}`}>
            {d.label}
          </label>
          <span className={`pill ${d.received ? 'bg-bayou-100 text-bayou-700' : 'bg-amber-100 text-amber-800'}`}>{d.received ? 'Received' : 'Missing'}</span>
        </li>
      ))}
    </ul>
  );
}
