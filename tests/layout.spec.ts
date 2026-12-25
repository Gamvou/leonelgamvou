import { expect, newContext, test } from './fixtures';
import AxeBuilder from '@axe-core/playwright';
import { allPages } from './pages';

const sizes = [360, 768, 1280, 1920];

for (const width of sizes) {
  test(`aucun défilement horizontal à ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const p of allPages) {
      await page.goto(p.path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${p.path} déborde de ${overflow} px`).toBeLessThanOrEqual(0);
    }
  });
}

test('zones tactiles d\'au moins 44 px sur mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const p of allPages) {
    await page.goto(p.path);
    // ouvre le menu pour mesurer aussi ses liens
    const menu = page.locator('#menu-toggle');
    if (await menu.isVisible()) await menu.click();
    const small = await page.evaluate(() => {
      const out: string[] = [];
      const targets = document.querySelectorAll<HTMLElement>('a[href], button, summary');
      for (const el of targets) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (el.closest('.skip-link')) continue;
        const svgLink = el.closest('svg');
        const h = r.height;
        const w = r.width;
        if (h < 43.5 || w < 43.5) out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(w)}x${Math.round(h)}${svgLink ? ' (svg)' : ''}`);
      }
      return out;
    });
    expect(small, `${p.path}`).toEqual([]);
  }
});

for (const scheme of ['light', 'dark'] as const) {
  test(`accessibilité WCAG 2.2 AA (axe), thème ${scheme}`, async ({ browser }, testInfo) => {
    const context = await newContext(browser, { colorScheme: scheme, ...(testInfo.project.use.viewport ? { viewport: testInfo.project.use.viewport } : {}), ...(testInfo.project.use.isMobile ? { isMobile: true, hasTouch: true } : {}) });
    const page = await context.newPage();
    for (const p of allPages) {
      await page.goto(`http://127.0.0.1:4321${p.path}`);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`), p.path).toEqual([]);
    }
    await context.close();
  });
}

test('respect de prefers-reduced-motion', async ({ browser }) => {
  const context = await newContext(browser, { reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4321/leonelgamvou/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await context.close();
});
