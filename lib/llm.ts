'use client';
// Browser → provider directly with the visitor's own key. Our server never sees it.
import { generateText, type LanguageModel } from 'ai';
import { createAnthropic, type AnthropicProviderSettings } from '@ai-sdk/anthropic';
import { createOpenAI, type OpenAIProviderSettings } from '@ai-sdk/openai';
import { createGoogleGenerativeAI, type GoogleGenerativeAIProviderSettings } from '@ai-sdk/google';
import type { ByokConfig } from './byok';

export function getModel(cfg: ByokConfig): LanguageModel {
  const base = { apiKey: cfg.apiKey, dangerouslyAllowBrowser: true };
  switch (cfg.provider) {
    case 'anthropic':
      return createAnthropic({
        ...base,
        headers: { 'anthropic-dangerous-direct-browser-access': 'true' },
      } as AnthropicProviderSettings)(cfg.model);
    case 'openai':
      return createOpenAI(base as OpenAIProviderSettings)(cfg.model);
    case 'google':
      return createGoogleGenerativeAI(base as GoogleGenerativeAIProviderSettings)(cfg.model);
    default:
      throw new Error(`Unknown provider ${cfg.provider}`);
  }
}

/**
 * One text completion with the visitor's key. `mock` (tests only) returns the canned
 * text with no network, so the suite never needs a real key.
 */
export async function generateWithKey(cfg: ByokConfig, prompt: string, mock: () => string): Promise<string> {
  if (cfg.provider === 'mock') return mock();
  const { text } = await generateText({ model: getModel(cfg), prompt, maxOutputTokens: 400 });
  return text;
}
