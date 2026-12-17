import { expect, type Page } from '@playwright/test';

export const SAMPLE_CHIP = 'Relocating family, pre-approved, needs 4BR by March';
export const SAMPLE_NAME = 'Jasmine Landry';
export const BYOK_HINT = 'Choose a provider and paste your API key in Settings to enable live AI.';

/** Seed the test-only mock provider so AI features run without a real key or network. */
export async function useMockKey(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('byok', JSON.stringify({ provider: 'mock', apiKey: 'test', model: 'mock' }));
  });
}

/** Qualify the relocating-family sample lead from /leads and wait for the result card. */
export async function qualifySample(page: Page) {
  await page.goto('/leads');
  await page.getByRole('button', { name: SAMPLE_CHIP }).click();
  await expect(page.getByLabel('Name')).toHaveValue(SAMPLE_NAME);
  await page.getByRole('button', { name: 'Qualify lead' }).click();
  const card = page.getByTestId('result-card');
  await expect(card).toBeVisible();
  return card;
}

export function column(page: Page, stage: string) {
  return page.getByTestId(`column-${stage.toLowerCase().replace(/\s+/g, '-')}`);
}

export function card(page: Page, name: string) {
  return page.getByTestId('lead-card').filter({ hasText: name });
}
