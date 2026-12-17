import { test, expect } from '@playwright/test';
import { BYOK_HINT, qualifySample, useMockKey } from './helpers';

// AC1: Submitting a sample lead shows a score, category, readiness, assigned agent and
// reason, labeled "AI" or "Rules fallback". The page never errors, even with no key set.
test('AC1: with no key, a sample lead is qualified by the rules fallback and routed to Maria', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const card = await qualifySample(page);
  await expect(card.getByTestId('score')).toHaveText('88');
  await expect(card.getByTestId('category')).toHaveText('Buyer');
  await expect(card.getByTestId('readiness')).toHaveText('Hot');
  await expect(card.getByTestId('agent')).toContainText('Maria Thibodeaux');
  await expect(card.getByTestId('reason')).toContainText(/pre-approved/i);
  await expect(card.getByTestId('qualified-by')).toHaveText('Rules fallback');
  // BYOK gate: no key and no shared endpoint -> the hint is shown.
  await expect(page.getByText(BYOK_HINT)).toBeVisible();
  expect(errors).toEqual([]);
});

test('AC1: with a key saved, the same lead is qualified by the AI and validated', async ({ page }) => {
  await useMockKey(page);
  const card = await qualifySample(page);
  await expect(card.getByTestId('qualified-by')).toHaveText('AI');
  await expect(card.getByTestId('score')).toHaveText('88');
  await expect(card.getByTestId('category')).toHaveText('Buyer');
  await expect(card.getByTestId('readiness')).toHaveText('Hot');
  await expect(card.getByTestId('agent')).toContainText('Maria Thibodeaux');
  await expect(card.getByTestId('reason')).not.toBeEmpty();
  await expect(page.getByText(BYOK_HINT)).toHaveCount(0);
});

test('AC1 edge: an investor lead typed by hand routes to the investment specialist', async ({ page }) => {
  await page.goto('/leads');
  await page.getByLabel('Name').fill('Theo Guidry');
  await page.getByLabel('Source').selectOption('Website');
  await page.getByLabel('Message').fill('Looking to invest in a duplex for rental income, want cash flow numbers.');
  await page.getByRole('button', { name: 'Qualify lead' }).click();
  const card = page.getByTestId('result-card');
  await expect(card.getByTestId('category')).toHaveText('Investor');
  await expect(card.getByTestId('agent')).toContainText('Andre Fontenot');
});
