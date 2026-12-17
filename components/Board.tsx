'use client';
import Link from 'next/link';
import { useEffect, useState, useTransition } from 'react';
import { moveLead } from '@/app/actions';
import { cap, STAGES, type Category, type Readiness, type Stage } from '@/lib/domain';
import { ReadinessPill } from './Badges';

export interface BoardLead {
  id: string;
  name: string;
  source: string;
  score: number;
  category: Category;
  readiness: Readiness;
  stage: Stage;
  agentName: string;
  visitor: boolean;
}

const slug = (s: string) => s.toLowerCase().replace(/\s+/g, '-');

export default function Board({ leads }: { leads: BoardLead[] }) {
  // No optimistic move: a card changes column only once the cookie write has landed, so
  // what the visitor sees is what survives a reload.
  const [pending, startTransition] = useTransition();
  const [savingId, setSavingId] = useState<string | null>(null);

  function move(id: string, to: Stage) {
    if (leads.find((l) => l.id === id)?.stage === to) return;
    setSavingId(id);
    startTransition(async () => {
      await moveLead(id, to);
    });
  }
  const [over, setOver] = useState<Stage | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div data-testid="board" data-ready={ready ? 'true' : 'false'} className="grid grid-cols-1 gap-4 md:grid-cols-5">
      {STAGES.map((stage, si) => {
        const items = leads.filter((l) => l.stage === stage);
        return (
          <section
            key={stage}
            data-testid={`column-${slug(stage)}`}
            aria-label={stage}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'move';
              setOver(stage);
            }}
            onDragLeave={() => setOver((s) => (s === stage ? null : s))}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              const id = e.dataTransfer.getData('text/plain');
              if (id) move(id, stage);
            }}
            className={`min-h-40 rounded-xl border p-2.5 transition ${over === stage ? 'border-bayou-500 bg-bayou-50' : 'border-slate-200 bg-slate-100/70'}`}
          >
            <h2 className="mb-2 flex items-center justify-between px-1 text-sm font-semibold">
              {stage}
              <span className="rounded-full bg-white px-2 text-xs text-slate-500">{items.length}</span>
            </h2>
            <ul className="space-y-2">
              {items.map((l) => (
                <li
                  key={l.id}
                  data-testid="lead-card"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData('text/plain', l.id);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  aria-busy={pending && savingId === l.id}
                  className={`cursor-grab rounded-lg border border-slate-200 bg-white p-2.5 text-sm shadow-sm active:cursor-grabbing ${pending && savingId === l.id ? 'opacity-50' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/pipeline/${l.id}`} className="font-semibold leading-tight hover:text-bayou-700 hover:underline">
                      {l.name}
                    </Link>
                    <span className="text-sm font-bold text-slate-700" title="Lead score">{l.score}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                    <ReadinessPill readiness={l.readiness} />
                    <span>{cap(l.category)}</span>
                    {l.visitor && <span className="pill bg-bayou-100 text-bayou-700">Yours</span>}
                  </div>
                  <div className="mt-1 text-xs text-slate-500">{l.agentName.split(' ')[0]} · {l.source}</div>
                  {/* Server-action forms: the buttons work even before the page has hydrated. */}
                  <div className="mt-2 flex gap-1">
                    {si > 0 && (
                      <form action={moveLead.bind(null, l.id, STAGES[si - 1])}>
                        <button type="submit" aria-label={`Move to ${STAGES[si - 1]}`} title={`Move to ${STAGES[si - 1]}`} className="rounded border border-slate-200 px-2 py-0.5 text-xs hover:bg-slate-100">
                          ←
                        </button>
                      </form>
                    )}
                    {si < STAGES.length - 1 && (
                      <form action={moveLead.bind(null, l.id, STAGES[si + 1])} className="flex-1">
                        <button type="submit" aria-label={`Move to ${STAGES[si + 1]}`} title={`Move to ${STAGES[si + 1]}`} className="w-full rounded border border-slate-200 px-2 py-0.5 text-left text-xs hover:bg-slate-100">
                          → {STAGES[si + 1]}
                        </button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
              {items.length === 0 && <li className="rounded-lg border border-dashed border-slate-300 p-3 text-center text-xs text-slate-400">Drop a lead here</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
