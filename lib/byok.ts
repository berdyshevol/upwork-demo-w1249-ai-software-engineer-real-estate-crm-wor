// The visitor's own key, kept only in their browser's localStorage under `byok`.
export type Provider = 'anthropic' | 'openai' | 'google' | 'mock';
export interface ByokConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDERS: { id: Exclude<Provider, 'mock'>; label: string; models: string[] }[] = [
  { id: 'anthropic', label: 'Anthropic', models: ['claude-haiku-4-5', 'claude-sonnet-4-6', 'claude-opus-4-7'] },
  { id: 'openai', label: 'OpenAI', models: ['gpt-4o-mini', 'gpt-4o', 'o1-mini'] },
  { id: 'google', label: 'Google', models: ['gemini-2.0-flash', 'gemini-2.5-pro'] },
];

export const BYOK_KEY = 'byok';
export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';
export const SHARED_PROGRESS = "Answering on the author's shared key, this takes a while. Add your own key in Settings for instant replies.";

export function loadByok(): ByokConfig | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<ByokConfig>;
    if (!v.provider || !v.apiKey || !v.model) return null;
    return v as ByokConfig;
  } catch {
    return null;
  }
}

export function saveByok(cfg: ByokConfig) {
  window.localStorage.setItem(BYOK_KEY, JSON.stringify(cfg));
}

export function clearByok() {
  window.localStorage.removeItem(BYOK_KEY);
}
