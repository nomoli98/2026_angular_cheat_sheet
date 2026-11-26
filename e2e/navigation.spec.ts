import { test, expect } from '@playwright/test';

test('the home page shows the index', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Index' })).toBeVisible();
});

test('a link on the home page opens the e2e demo page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'E2E tests (Playwright)' }).click();

    await expect(page).toHaveURL('/tests/e2e-test');
    await expect(page.getByRole('heading', { name: 'E2E tests (Playwright)' })).toBeVisible();
});

test('a link on the home page opens the ng generate page', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: 'Generate files (ng g)' }).click();

    await expect(page).toHaveURL('/components/generate');
    await expect(
        page.getByRole('heading', { name: 'Generate files (ng g)', level: 2 }),
    ).toBeVisible();
});
