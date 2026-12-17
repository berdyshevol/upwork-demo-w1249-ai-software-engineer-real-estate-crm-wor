import { test, expect } from '@playwright/test';
import { SAMPLE_NAME, card, column, qualifySample } from './helpers';

// AC5: "Reset demo" restores the original seeded state.
test('AC5: Reset demo restores the seeded state', async ({ page }) => {
  await qualifySample(page);
  await page.goto('/pipeline');
  await card(page, 'Marcus Hebert').getByRole('button', { name: 'Move to Contacted' }).click();
  await expect(column(page, 'Contacted').getByTestId('lead-card').filter({ hasText: 'Marcus Hebert' })).toBeVisible();

  await page.goto('/transaction');
  await page.getByLabel('Proof of insurance').check();
  await expect(page.getByTestId('doc-progress')).toContainText('(71%)');

  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(page.getByTestId('doc-progress')).toContainText('4 of 7 documents received (57%)');
  await page.reload();
  await expect(page.getByTestId('doc-progress')).toContainText('(57%)');

  await page.goto('/pipeline');
  await expect(page.getByTestId('lead-card')).toHaveCount(8);
  await expect(card(page, SAMPLE_NAME)).toHaveCount(0);
  await expect(column(page, 'New').getByTestId('lead-card').filter({ hasText: 'Marcus Hebert' })).toBeVisible();
});
