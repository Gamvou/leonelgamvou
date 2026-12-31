import type { Page } from '@playwright/test';
import { expect, test } from './fixtures';
import { BASE, allPages } from './pages';

const collectErrors = (page: Page): string[] => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') errors.push(`console ${m.type()}: ${m.text()}`);
  });
  page.on('requestfailed', (r) => errors.push(`requestfailed: ${r.url()}`));
  return errors;
};

for (const p of allPages) {
  test.describe(p.name, () => {
    test('se charge sans erreur, sans image ni lien cassé', async ({ page, request, baseURL }) => {
      const errors = collectErrors(page);
      const response = await page.goto(p.path);
      expect(response?.status()).toBe(200);
      await page.waitForLoadState('load');

      // force le chargement des images différées (loading="lazy") avant de les contrôler
      await page.evaluate(async () => {
        const imgs = Array.from(document.images);
        imgs.forEach((i) => (i.loading = 'eager'));
        await Promise.all(imgs.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = () => r(null); }))));
      });
      const brokenImages = await page.$$eval('img', (imgs) => imgs.filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')));
      expect(brokenImages, 'images cassées').toEqual([]);

      const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href') ?? ''));
      const local = hrefs.filter((h) => !/^(https?:|mailto:|tel:)/i.test(h));
      const outsideBase = local.filter((h) => !h.startsWith('#') && !h.startsWith(`${BASE}/`));
      expect(outsideBase, 'liens internes qui ignorent la base').toEqual([]);
      const broken: string[] = [];
      for (const href of new Set(local.filter((h) => !h.startsWith('#')).map((h) => h.split('#')[0] ?? ''))) {
        const res = await request.get(new URL(href, baseURL).href);
        if (!res.ok()) broken.push(`${href} -> ${res.status()}`);
      }
      expect(broken, 'liens internes cassés').toEqual([]);

      for (const hash of new Set(local.filter((h) => h.startsWith('#')).map((h) => h.slice(1)).filter(Boolean))) {
        await expect(page.locator(`[id="${hash}"]`), `ancre #${hash}`).toHaveCount(1);
      }
      const assets = await page.$$eval('img[src], link[href], script[src]', (els) => els.map((e) => e.getAttribute('src') ?? e.getAttribute('href') ?? ''));
      const badAssets = assets.filter((a) => a.startsWith('/') && !a.startsWith(`${BASE}/`) && !a.startsWith('//'));
      expect(badAssets, 'ressources qui ignorent la base').toEqual([]);
      expect(errors, 'erreurs console').toEqual([]);
    });

    test('structure et référencement', async ({ page, request, baseURL }) => {
      await page.goto(p.path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('html')).toHaveAttribute('lang', p.lang === 'fr' ? 'fr-CA' : 'en-CA');
      const title = await page.title();
      expect(title.length).toBeGreaterThan(5);
      expect(title.length).toBeLessThanOrEqual(70);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect((description ?? '').length).toBeGreaterThan(40);
      expect((description ?? '').length).toBeLessThanOrEqual(200);
      const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(canonical).toBe(new URL(p.path, 'https://gamvou.github.io').href);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://gamvou.github.io/leonelgamvou/og.png');
      const hreflangs = await page.$$eval('link[rel="alternate"][hreflang]', (ls) => ls.map((l) => `${l.getAttribute('hreflang')}=${l.getAttribute('href')}`));
      expect(hreflangs).toContain(`fr=${new URL(p.lang === 'fr' ? p.path : p.other, 'https://gamvou.github.io').href}`);
      expect(hreflangs).toContain(`en=${new URL(p.lang === 'en' ? p.path : p.other, 'https://gamvou.github.io').href}`);
      expect(hreflangs).toContain(`x-default=${new URL(p.lang === 'en' ? p.path : p.other, 'https://gamvou.github.io').href}`);
      // la page équivalente existe et renvoie vers celle-ci
      const res = await request.get(new URL(p.other, baseURL).href);
      expect(res.status()).toBe(200);
      expect(await res.text()).toContain(`href="${new URL(p.path, 'https://gamvou.github.io').href}"`);
      await expect(page.locator('a[hreflang]').first()).toHaveAttribute('href', p.other);
    });
  });
}

test('titres uniques', async ({ page }) => {
  const seen = new Map<string, string>();
  for (const p of allPages) {
    await page.goto(p.path);
    const title = await page.title();
    expect(seen.get(title), `titre en double : ${title}`).toBeUndefined();
    seen.set(title, p.path);
  }
});

test('données structurées valides', async ({ page }) => {
  await page.goto(`${BASE}/`);
  const person = JSON.parse((await page.locator('script[type="application/ld+json"]').first().textContent()) ?? '{}');
  expect(person['@type']).toBe('Person');
  expect(person.name).toBe('Leonel Gamvou Tak-lai');
  expect(person.sameAs.length).toBe(3);
  await page.goto(`${BASE}/research/`);
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  const types = blocks.map((b) => JSON.parse(b)['@type']);
  expect(types).toEqual(['ScholarlyArticle', 'ScholarlyArticle']);
});

test('plan du site avec alternatives de langue', async ({ request }) => {
  const index = await request.get(`${BASE}/sitemap-index.xml`);
  expect(index.status()).toBe(200);
  const sitemap = await (await request.get(`${BASE}/sitemap-0.xml`)).text();
  expect(sitemap).toContain('https://gamvou.github.io/leonelgamvou/research/');
  expect(sitemap).toContain('https://gamvou.github.io/leonelgamvou/fr/recherche/');
  // les redirections des anciennes adresses n'y figurent pas
  expect(sitemap).not.toMatch(/leonelgamvou\/(en|projets|recherche|formation|distinctions)\//);
  expect(sitemap).toContain('hreflang="en-CA"');
  expect(sitemap).not.toContain('404');
});

test('le PDF des diapositives garde son adresse', async ({ request }) => {
  const res = await request.get(`${BASE}/Gamvou_Presentation_Workshop_VERIFAI.pdf`);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

test('la page 404 est bilingue et non indexée', async ({ page }) => {
  const res = await page.goto(`${BASE}/404.html`);
  expect(res?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-CA');
  await expect(page.locator('section[lang="fr"]')).toHaveCount(1);
});
