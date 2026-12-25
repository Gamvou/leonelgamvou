const { test, expect } = require('@playwright/test');

const pages = ['index', 'publications', 'projects', 'education', 'experience'];

for (const name of pages) {
  test.describe(name, () => {
    test('loads without console errors, broken images or broken internal links', async ({ page, request, baseURL }) => {
      const errors = [];
      page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
      page.on('console', (m) => {
        if (m.type() === 'error') errors.push(`console: ${m.text()}`);
      });

      // External resources (Google Fonts, etc.) are stubbed so tests don't depend on the network.
      await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.fulfill({ status: 200, body: '' }));

      const response = await page.goto(`/${name}.html`);
      expect(response.status()).toBe(200);
      await page.waitForLoadState('load');

      const brokenImages = await page.$$eval('img', (imgs) =>
        imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
      expect(brokenImages, 'broken images').toEqual([]);

      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
      const internal = [...new Set(hrefs
        .filter((h) => !/^(https?:|mailto:|tel:|javascript:)/i.test(h))
        .map((h) => h.split('#')[0])
        .filter(Boolean))];
      const broken = [];
      for (const href of internal) {
        const res = await request.get(new URL(href, `${baseURL}/${name}.html`).href);
        if (!res.ok()) broken.push(`${href} -> ${res.status()}`);
      }
      expect(broken, 'broken internal links').toEqual([]);

      expect(errors, 'console errors').toEqual([]);
    });
  });
}
