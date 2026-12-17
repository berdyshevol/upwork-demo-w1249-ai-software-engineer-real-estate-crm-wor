import { test, expect } from '@playwright/test';

// AC4: On /transaction, toggling a document updates progress and reminders, and near-due
// deadlines are highlighted.
test('AC4: toggling a document updates progress and reminders; near-due deadlines are highlighted', async ({ page }) => {
  await page.goto('/transaction');
  await expect(page.getByTestId('doc-progress')).toContainText('4 of 7 documents received (57%)');

  const inspection = page.getByTestId('deadline-inspection');
  await expect(inspection).toContainText('2 days');
  await expect(inspection).toHaveAttribute('data-urgent', 'true');
  await expect(page.getByTestId('deadline-closing')).toHaveAttribute('data-urgent', 'false');

  const reminders = page.getByTestId('reminders');
  await expect(reminders).toContainText('Inspection in 2 days');
  await expect(reminders).toContainText('Missing: Proof of insurance');

  await page.getByLabel('Proof of insurance').check();
  await expect(page.getByTestId('doc-progress')).toContainText('5 of 7 documents received (71%)');
  await expect(reminders).not.toContainText('Missing: Proof of insurance');

  await page.reload();
  await expect(page.getByTestId('doc-progress')).toContainText('5 of 7 documents received (71%)');
  await expect(page.getByLabel('Proof of insurance')).toBeChecked();
  await expect(page.getByTestId('reminders')).not.toContainText('Missing: Proof of insurance');
});

test('AC4 edge: un-checking a received document adds a missing-document reminder', async ({ page }) => {
  await page.goto('/transaction');
  await page.getByLabel('Purchase agreement').uncheck();
  await expect(page.getByTestId('doc-progress')).toContainText('3 of 7 documents received (43%)');
  await expect(page.getByTestId('reminders')).toContainText('Missing: Purchase agreement');
});
