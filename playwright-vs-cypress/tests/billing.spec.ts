// tests/billing.spec.ts (example)
import { test, expect } from '@playwright/test';

test('tenant admin sees the upgraded plan after checkout', async ({
  page,
  context,
  request,
}) => {
  // 1. Seed isolated state through the API, not the UI.
  //    Every test creates its own tenant, so parallel workers and
  //    shards can never collide on shared data.
  const seed = await request.post('/api/test/seed-tenant', {
    headers: { Authorization: `Bearer ${process.env.E2E_API_TOKEN}` },
    data: { plan: 'starter', role: 'admin' },
  });
  expect(seed.ok()).toBeTruthy();
  const { sessionToken, tenantId } = await seed.json();

  await context.addCookies([
    {
      name: 'session',
      value: sessionToken,
      domain: new URL(process.env.BASE_URL ?? 'http://localhost:3000').hostname,
      path: '/',
    },
  ]);

  // 2. Mock the third-party edge you do not control.
  //    The billing provider's status endpoint is stubbed, so the test
  //    is deterministic even when the provider is slow or down.
  await page.route('**/api/billing/provider-status', (route) =>
    route.fulfill({ json: { provider: 'ok', plan: 'pro', tenantId } }),
  );

  // 3. Start on the screen under test and assert on state.
  //    Web-first assertions retry until the condition holds or the
  //    timeout expires; actions auto-wait for actionability.
  await page.goto('/settings/billing');
  await expect(page.getByRole('heading', { name: 'Billing' })).toBeVisible();
  await expect(page.getByTestId('current-plan')).toHaveText('Pro');
  await expect(page.getByRole('button', { name: 'Manage subscription' })).toBeEnabled();
});
