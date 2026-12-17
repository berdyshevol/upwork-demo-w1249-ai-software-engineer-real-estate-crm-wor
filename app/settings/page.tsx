'use client';
import { useEffect, useState } from 'react';
import { clearByok, loadByok, PROVIDERS, saveByok, type Provider } from '@/lib/byok';

type Real = Exclude<Provider, 'mock'>;

export default function SettingsPage() {
  const [provider, setProvider] = useState<Real>('anthropic');
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(PROVIDERS[0].models[0]);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const cfg = loadByok();
    if (cfg && cfg.provider !== 'mock') {
      setProvider(cfg.provider);
      setApiKey(cfg.apiKey);
      setModel(cfg.model);
    }
  }, []);

  const p = PROVIDERS.find((x) => x.id === provider)!;

  return (
    <div className="max-w-xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold">AI settings</h1>
        <p className="mt-1 text-slate-600">
          Bring your own key for instant answers. It is stored only in this browser (localStorage) and sent straight to the
          provider — never to this demo’s server. Without a key, AI runs on the author’s shared key through a slow queue,
          and the rules scorer covers anything it cannot answer.
        </p>
      </div>
      <form
        className="card space-y-4 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!apiKey.trim()) return setStatus('Paste a key first.');
          saveByok({ provider, apiKey: apiKey.trim(), model });
          window.dispatchEvent(new Event('byok-changed'));
          setStatus(`Saved. Lead scoring and follow-ups now use ${p.label} · ${model}.`);
        }}
      >
        <div>
          <label htmlFor="provider" className="label">Provider</label>
          <select
            id="provider"
            className="input"
            value={provider}
            onChange={(e) => {
              const next = e.target.value as Real;
              setProvider(next);
              setModel(PROVIDERS.find((x) => x.id === next)!.models[0]);
            }}
          >
            {PROVIDERS.map((x) => (
              <option key={x.id} value={x.id}>{x.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="api-key" className="label">{p.label} API key</label>
          <input id="api-key" type="password" autoComplete="off" className="input font-mono" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste your key" />
        </div>
        <div>
          <label htmlFor="model" className="label">Model</label>
          <select id="model" className="input" value={model} onChange={(e) => setModel(e.target.value)}>
            {p.models.map((m, i) => (
              <option key={m} value={m}>{m}{i === 0 ? ' (default)' : ''}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary">Save</button>
          <button
            type="button"
            className="btn-ghost"
            onClick={() => {
              clearByok();
              setApiKey('');
              window.dispatchEvent(new Event('byok-changed'));
              setStatus('Key cleared. AI falls back to the shared key, then the rules scorer.');
            }}
          >
            Clear
          </button>
        </div>
        {status && <p role="status" className="text-sm text-bayou-700">{status}</p>}
      </form>
    </div>
  );
}
