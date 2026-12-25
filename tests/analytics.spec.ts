import { allPages } from './pages';
import { counterHosts, expect, test } from './fixtures';

const scriptUrl = 'https://gc.zgo.at/count.js';
const endpoint = 'https://leonelgamvou.goatcounter.com/count';

test('le script GoatCounter est présent une seule fois sur chaque page, en français et en anglais', async ({ page }) => {
  for (const p of allPages) {
    await page.goto(p.path);
    const scripts = page.locator('script[data-goatcounter]');
    await expect(scripts, p.path).toHaveCount(1);
    await expect(scripts.first(), p.path).toHaveAttribute('src', scriptUrl);
    await expect(scripts.first(), p.path).toHaveAttribute('data-goatcounter', endpoint);
    await expect(page.locator(`script[src="${scriptUrl}"]`), p.path).toHaveCount(1);
  }
});

test('les tests ne contactent jamais le vrai compteur : toute requête reçoit une réponse locale vide', async ({ page }) => {
  const answers: { url: string; server: string | undefined; body: number }[] = [];
  page.on('response', async (r) => {
    if (counterHosts.test(r.url())) answers.push({ url: r.url(), server: r.headers()['server'], body: (await r.body()).length });
  });
  await page.goto(allPages[0]!.path);
  await page.waitForLoadState('networkidle');
  expect(answers.length).toBeGreaterThanOrEqual(1);
  for (const a of answers) {
    expect(a.server, `réponse réelle de ${a.url}`).toBeUndefined();
    expect(a.body).toBe(0);
  }
});
