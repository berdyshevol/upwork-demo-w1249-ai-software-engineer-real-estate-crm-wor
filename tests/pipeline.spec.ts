import { test, expect } from '@playwright/test';
import { SAMPLE_NAME, card, column, qualifySample } from './helpers';

// AC2: A newly qualified lead appears in the New column. Moving it to Contacted survives
// a page reload and adds a timeline entry.
test('AC2: a new lead lands in New, moves to Contacted, survives reload and logs the change', async ({ page }) => {
  await qualifySample(page);
  await page.goto('/pipeline');
  await expect(column(page, 'New').getByTestId('lead-card').filter({ hasText: SAMPLE_NAME })).toBeVisible();
  // Seeded leads are present too.
  await expect(page.getByTestId('lead-card')).toHaveCount(9);

  await card(page, SAMPLE_NAME).getByRole('button', { name: 'Move to Contacted' }).click();
  await expect(column(page, 'Contacted').getByTestId('lead-card').filter({ hasText: SAMPLE_NAME })).toBeVisible();

  await page.reload();
  await expect(column(page, 'Contacted').getByTestId('lead-card').filter({ hasText: SAMPLE_NAME })).toBeVisible();
  await expect(column(page, 'New').getByTestId('lead-card').filter({ hasText: SAMPLE_NAME })).toHaveCount(0);

  await card(page, SAMPLE_NAME).getByRole('link', { name: SAMPLE_NAME }).click();
  await expect(page.getByRole('heading', { name: SAMPLE_NAME })).toBeVisible();
  await expect(page.getByTestId('timeline')).toContainText('Stage changed: New → Contacted');
  await expect(page.getByTestId('lead-stage')).toHaveText('Contacted');
});

test('AC2 edge: dragging a seeded card to another column on desktop moves it and persists', async ({ page }) => {
  await page.goto('/pipeline');
  const name = 'Marcus Hebert';
  await expect(column(page, 'New').getByTestId('lead-card').filter({ hasText: name })).toBeVisible();
  // Drag-and-drop is a client feature: wait until the board has hydrated.
  await expect(page.getByTestId('board')).toHaveAttribute('data-ready', 'true');
  await card(page, name).dragTo(column(page, 'Showing'));
  await expect(column(page, 'Showing').getByTestId('lead-card').filter({ hasText: name })).toBeVisible();
  await page.reload();
  await expect(column(page, 'Showing').getByTestId('lead-card').filter({ hasText: name })).toBeVisible();
});

test('AC2 edge: visitor leads are capped at 10, oldest dropped', async ({ page }) => {
  await page.goto('/leads');
  for (let i = 1; i <= 11; i++) {
    await page.getByLabel('Name').fill(`Cap Test ${i}`);
    await page.getByLabel('Message').fill('Pre-approved buyer looking for a 3BR by June.');
    await page.getByRole('button', { name: 'Qualify lead' }).click();
    await expect(page.getByTestId('result-card')).toContainText(`Cap Test ${i}`);
  }
  await page.goto('/pipeline');
  await expect(page.getByTestId('lead-card')).toHaveCount(18);
  await expect(page.getByRole('link', { name: 'Cap Test 11', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Cap Test 1', exact: true })).toHaveCount(0);
});
