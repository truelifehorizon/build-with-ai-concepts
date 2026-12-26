import { expect, test } from '@playwright/test';

// End-to-end smoke test. The API response below is a MOCK (page.route):
// it proves UI wiring in a real browser, not the real API contract.
// Keep one unmocked smoke against staging for the contract.
test('books page lists Dune', async ({ page }) => {
  await page.route('**/api/books', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([{ id: 1, title: 'Dune', authorId: 7 }]),
    }),
  );

  await page.goto('/books');
  await expect(page.getByRole('heading', { name: 'Books' })).toBeVisible();
  await expect(page.getByText('Dune')).toBeVisible();
});
