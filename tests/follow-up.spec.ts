import { test, expect } from '@playwright/test';
import { BYOK_HINT, useMockKey } from './helpers';

// AC3: "Draft follow-up" produces a personalized message that can be copied.
test('AC3: Draft follow-up writes a personalized message that can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await useMockKey(page);
  await page.goto('/pipeline');
  await page.getByRole('link', { name: 'Marcus Hebert' }).click();
  await page.getByRole('button', { name: 'Draft follow-up' }).click();
  const draft = page.getByTestId('follow-up-text');
  await expect(draft).toContainText('Marcus');
  await expect(draft).toContainText('Maria');
  await expect(page.getByTestId('follow-up-by')).toHaveText('AI');
  await page.getByRole('button', { name: 'Copy' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain('Marcus');
});

test('AC3 edge: with no key, the follow-up falls back to a template and shows the BYOK hint', async ({ page }) => {
  await page.goto('/pipeline');
  await page.getByRole('link', { name: 'Marcus Hebert' }).click();
  await page.getByRole('button', { name: 'Draft follow-up' }).click();
  await expect(page.getByTestId('follow-up-text')).toContainText('Marcus');
  await expect(page.getByTestId('follow-up-by')).toHaveText('Template');
  await expect(page.getByText(BYOK_HINT)).toBeVisible();
});
