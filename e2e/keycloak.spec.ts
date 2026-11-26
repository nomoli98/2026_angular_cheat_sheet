import { test, expect, Page } from '@playwright/test';

// OPTIONAL add-on (KEYCLOAK.md). Two groups:
// - "Keycloak down": always runnable, checks the pages still work without the server
// - "Keycloak up": needs `npm run keycloak` (Docker), skipped otherwise
const DISCOVERY = 'http://localhost:8080/realms/cheatsheet/.well-known/openid-configuration';

async function keycloakIsUp(): Promise<boolean> {
    try {
        return (await fetch(DISCOVERY, { signal: AbortSignal.timeout(2000) })).ok;
    } catch {
        return false;
    }
}

// on Keycloak's own login page (ids are the same in every Keycloak theme)
async function keycloakLogin(page: Page, username: string, password: string) {
    await page.waitForURL(/localhost:8080\/realms\/cheatsheet\//);
    await page.locator('#username').fill(username);
    await page.locator('#password').fill(password);
    await page.locator('#kc-login').click();
}

test.describe('Keycloak down', () => {
    test.beforeAll(async () => {
        test.skip(await keycloakIsUp(), 'Keycloak is running: see the "Keycloak up" tests');
    });

    test('the page explains how to start Keycloak', async ({ page }) => {
        await page.goto('/security/keycloak/setup');

        await expect(page.getByTestId('keycloak-status')).toContainText('Keycloak is not running');
        await expect(page.getByRole('heading', { name: /Step 1\. Run Keycloak/ })).toBeVisible();
    });

    test('the guarded page does not redirect to a dead login page', async ({ page }) => {
        await page.goto('/security/keycloak/roles/admin-area');

        await expect(page).toHaveURL(/\/security\/keycloak\/roles\?forbidden=.*down=true/);
        await expect(page.getByTestId('keycloak-forbidden')).toContainText(
            'Keycloak is not running',
        );
    });

    test('the rest of the app does not care', async ({ page }) => {
        await page.goto('/security/token/login');

        await expect(page.getByRole('heading', { name: 'Login / Logout (token)' })).toBeVisible();
    });
});

test.describe('Keycloak up', () => {
    test.beforeAll(async () => {
        test.skip(!(await keycloakIsUp()), 'Keycloak is not running (npm run keycloak)');
    });

    test('log in through Keycloak, survive a refresh, log out', async ({ page }) => {
        await page.goto('/security/keycloak/login');
        await page.locator('main').getByRole('button', { name: 'Log in', exact: true }).click();

        await keycloakLogin(page, 'bob', 'BobIsTheBest99#');

        await expect(page).toHaveURL(/\/security\/keycloak\/login/);
        await expect(page.getByText('You are bob')).toBeVisible();

        await page.reload(); // check-sso finds the Keycloak session
        await expect(page.getByText('You are bob')).toBeVisible();

        await page
            .getByTestId('keycloak-status')
            .getByRole('button', { name: /Log out/ })
            .click();
        await expect(page.getByTestId('keycloak-status')).toContainText('Not logged in');
    });

    test('the role guard: alice is blocked, bob gets in', async ({ page }) => {
        // logged out → the guard sends us to Keycloak, then back to the admin area
        await page.goto('/security/keycloak/roles/admin-area');
        await keycloakLogin(page, 'alice', 'AliceIsTheBest99#');

        await expect(page).toHaveURL(/\/security\/keycloak\/roles\?forbidden=/);
        await expect(page.getByTestId('keycloak-forbidden')).toContainText('needs the realm role');

        await page
            .getByTestId('keycloak-status')
            .getByRole('button', { name: /Log out/ })
            .click();
        await expect(page.getByTestId('keycloak-status')).toContainText('Not logged in');

        await page.goto('/security/keycloak/roles/admin-area');
        await keycloakLogin(page, 'bob', 'BobIsTheBest99#');
        await expect(page.getByRole('heading', { name: 'Keycloak admin area' })).toBeVisible();
    });

    test('both APIs accept the token, and refuse a modified one', async ({ page }) => {
        await page.goto('/security/keycloak/api');
        await page
            .getByTestId('keycloak-status')
            .getByRole('button', { name: /Log in/ })
            .click();
        await keycloakLogin(page, 'bob', 'BobIsTheBest99#');
        await expect(page.getByText(/Expires in \d+ s/)).toBeVisible();

        const calls = page.getByTestId('keycloak-calls');
        await page.getByRole('button', { name: '/keycloak/admin' }).click();
        await expect(calls).toContainText('200 OK: bob (auth-server.js');

        await page.getByRole('button', { name: '/admin', exact: true }).click();
        await expect(calls).toContainText('200 OK: bob (keycloak-server.mjs');

        await page.getByRole('button', { name: 'With a modified token (+admin)' }).click();
        await expect(calls).toContainText('401 invalid token: signature verification failed');
    });
});
