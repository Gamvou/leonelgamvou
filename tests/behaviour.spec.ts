import { expect, newContext, test } from './fixtures';
import { BASE, allPages, pairs, redirects } from './pages';

const ORIGIN = 'http://127.0.0.1:4321';

test.describe('anciennes adresses', () => {
  for (const r of redirects) {
    test(`${r.from} mène à ${r.to}`, async ({ page, request }) => {
      const html = await (await request.get(r.from)).text();
      expect(html).toContain(`url=${r.to}`);
      expect(html).toContain(`rel="canonical" href="https://gamvou.github.io${r.to}"`);
      await page.goto(r.from);
      await page.waitForURL(`**${r.to}`);
      await expect(page.locator('h1')).toHaveCount(1);
    });
  }
});

test.describe('changement de langue', () => {
  for (const p of pairs) {
    test(`${p.fr} et ${p.en}`, async ({ page }) => {
      await page.goto(`${BASE}${p.fr}`);
      await page.locator('a[hreflang="en"]').first().click();
      await expect(page).toHaveURL(`${ORIGIN}${BASE}${p.en}`);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en-CA');
      await page.locator('a[hreflang="fr"]').first().click();
      await expect(page).toHaveURL(`${ORIGIN}${BASE}${p.fr}`);
    });
  }
});

test("lien actif du menu calculé à partir de l'URL", async ({ page }) => {
  await page.goto(`${BASE}/fr/recherche/`);
  await expect(page.locator('.nav-list a[aria-current="page"]')).toHaveText('Recherche');
  await page.goto(`${BASE}/fr/projets/norlease/`);
  await expect(page.locator('.nav-list a[aria-current="page"]')).toHaveText('Projets');
  await page.goto(`${BASE}/education/`);
  await expect(page.locator('.nav-list a[aria-current="page"]')).toHaveText('Education');
});

test("lien d'évitement et menu au clavier", async ({ page, isMobile }) => {
  await page.goto(`${BASE}/`);
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  if (!isMobile) return;
  await page.goto(`${BASE}/`);
  const menu = page.locator('#menu-toggle');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('.nav-list')).toBeHidden();
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.nav-list a').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
});

test('bouton de thème : bascule et mémorisation', async ({ browser }) => {
  const context = await newContext(browser, { colorScheme: 'light' });
  const p = await context.newPage();
  await p.goto(`${ORIGIN}${BASE}/`);
  const bg = () => p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  expect(await bg()).toBe('rgb(247, 249, 248)');
  await p.locator('#theme-toggle').click();
  expect(await bg()).toBe('rgb(15, 23, 20)');
  await p.reload();
  expect(await bg()).toBe('rgb(15, 23, 20)');
  await context.close();
});

test('thème sombre suivant le système', async ({ browser }) => {
  const context = await newContext(browser, { colorScheme: 'dark' });
  const p = await context.newPage();
  await p.goto(`${ORIGIN}${BASE}/`);
  expect(await p.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(15, 23, 20)');
  await context.close();
});

test('lisible et navigable sans JavaScript', async ({ browser }) => {
  const context = await newContext(browser, { javaScriptEnabled: false, viewport: { width: 390, height: 800 } });
  const p = await context.newPage();
  await p.goto(`${ORIGIN}${BASE}/`);
  await expect(p.locator('h1')).toBeVisible();
  await expect(p.locator('.nav-list a').first()).toBeVisible();
  await expect(p.locator('#menu-toggle')).toBeHidden();
  await expect(p.locator('#theme-toggle')).toBeHidden();
  await p.goto(`${ORIGIN}${BASE}/recherche/`);
  await expect(p.locator('article#fp16-mobilenetv3 a[href^="https://doi.org/"]')).toBeVisible();
  await context.close();
});

test('page Recherche : publications seules, sans intérêts, domaines connexes ni résumés', async ({ page }) => {
  for (const [path, type] of [
    [`${BASE}/research/`, /Journal article|Workshop paper/],
    [`${BASE}/fr/recherche/`, /Article de revue|Communication d'atelier/],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('main h2')).toHaveText(['Publications']);
    await expect(page.locator('main')).not.toContainText(/Research interests|Intérêts de recherche|Related areas|Domaines connexes/i);
    await expect(page.locator('main')).not.toContainText(/We measure the effect|We survey the verification|Nous mesurons|Nous passons en revue|Nous recensons/i);
    const articles = page.locator('main article');
    await expect(articles).toHaveCount(2);
    for (let n = 0; n < 2; n++) {
      // type et année, auteurs, revue ou atelier, statut : quatre paragraphes, aucun résumé
      await expect(articles.nth(n).locator('p')).toHaveCount(4);
      await expect(articles.nth(n).locator('h3')).toBeVisible();
      await expect(articles.nth(n).locator('p').first()).toHaveText(type);
    }
  }
});

test('liens attendus de chaque publication', async ({ page }) => {
  const expected = [
    {
      path: `${BASE}/fr/recherche/`,
      slides: 'Diapositives (PDF)',
      workshop: "Page de l'atelier",
    },
    {
      path: `${BASE}/research/`,
      slides: 'Slides (PDF)',
      workshop: 'Workshop page',
    },
  ];
  for (const e of expected) {
    await page.goto(e.path);
    const fp16 = page.locator('article#fp16-mobilenetv3');
    const verifai = page.locator('article#verifai-2026');
    // FP16 : uniquement le DOI
    const fp16Links = await fp16.locator('ul a').evaluateAll((as) => as.map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href') })));
    expect(fp16Links, e.path).toEqual([{ text: 'DOI 10.1002/eng2.71186', href: 'https://doi.org/10.1002/eng2.71186' }]);
    // VERIFAI : la page de l'atelier et les diapositives, sans DOI
    const verifaiLinks = await verifai.locator('ul a').evaluateAll((as) => as.map((a) => ({ text: a.textContent?.trim(), href: a.getAttribute('href') })));
    expect(verifaiLinks, e.path).toEqual([
      { text: e.workshop, href: 'https://www.laser-foundation.org/verifai-2026-provisional-program/#paper-27' },
      { text: e.slides, href: `${BASE}/Gamvou_Presentation_Workshop_VERIFAI.pdf` },
    ]);
    // plus de référence BibTeX ni de bouton de copie, sur aucune publication
    await expect(page.locator('details, pre, button[data-copy-target], [data-copy-status]')).toHaveCount(0);
    await expect(page.locator('article#fp16-mobilenetv3 a', { hasText: /full paper|article complet/i })).toHaveCount(0);
  }
});

test.describe('accueil', () => {
  for (const path of [`${BASE}/`, `${BASE}/fr/`]) {
    test(`${path} : sans sections projets ni publications, listes à puces visibles`, async ({ page }) => {
      const style = (selector: string) =>
        page.locator(selector).evaluateAll((items) =>
          items.map((li) => {
            const item = getComputedStyle(li);
            const list = getComputedStyle(li.parentElement!);
            return [item.display, list.listStyleType, list.paddingLeft, item.fontSize, item.paddingTop, item.color === getComputedStyle(document.body).color].join(' ');
          }),
        );
      await page.goto(path);
      await expect(page.locator('#featured-h, #latest-h, main article')).toHaveCount(0);
      for (const heading of ['#research-h', '#engineering-h']) {
        const items = await style(`${heading} + ul > li`);
        expect(items.length).toBeGreaterThan(0);
        expect(new Set(items), heading).toEqual(new Set(['list-item disc 20px 15px 0px true']));
      }
      // les liens sous les listes restent sans puce
      await expect(page.locator('section[aria-labelledby="research-h"] li a, section[aria-labelledby="engineering-h"] li a')).toHaveCount(0);
    });
  }
});

test('le schéma du cycle de vie est un jeu de liens accessibles au clavier', async ({ page, isMobile }) => {
  await page.goto(`${BASE}/fr/`);
  const group = page.locator(isMobile ? 'svg.lc-v' : 'svg.lc-h');
  await expect(group).toBeVisible();
  await expect(group.locator('title')).toHaveCount(1);
  await expect(group.locator('desc')).toHaveCount(1);
  const links = group.locator('a');
  await expect(links).toHaveCount(1);
  await expect(links.nth(0)).toHaveAttribute('href', `${BASE}/fr/recherche/#verifai-2026`);
  await links.nth(0).focus();
  await expect(links.nth(0)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/fr\/recherche\/#verifai-2026$/);
  // la quantification FP16 n'apparaît plus dans le schéma
  await page.goto(`${BASE}/fr/`);
  await expect(page.locator('figure.lc')).not.toContainText(/FP16/i);
});

test('aucun texte provisoire ni formule proscrite', async ({ page }) => {
  const banned = [/lorem/i, /à venir/i, /coming soon/i, /todo/i, /passionn/i, /innovant/i, /à la pointe/i, /de bout en bout/i, /solutions? robustes?/i, /au croisement/i, /tirer parti/i, /cutting-edge/i, /leverag/i, /seamless/i, /robust solution/i, /\bdelve/i, /at the intersection/i, /prestigieu/i, /compétitiv/i, /—/, /–/];
  for (const p of allPages) {
    await page.goto(p.path);
    const text = await page.locator('body').innerText();
    for (const re of banned) expect(text, `${p.path} contient ${re}`).not.toMatch(re);
  }
});

test('faits écartés ou à ne pas publier', async ({ page }) => {
  for (const p of allPages) {
    await page.goto(p.path);
    const text = await page.locator('body').innerText();
    for (const forbidden of ['Alain', 'Girard', 'Villebremier', 'Taklai', 'email.com', '400+', '400 ', 'Customer Revenue', 'ACM Computing Surveys']) {
      expect(text, `${p.path} contient « ${forbidden} »`).not.toContain(forbidden);
    }
  }
});

test.describe("logos des organismes (page Distinctions)", () => {
  const cases = [
    { path: `${BASE}/fr/distinctions/`, alts: ["Logo de l'Union africaine", "Logo du Laboratoire d'informatique formelle (LIF), UQAC", 'Logo de VERIFAI 2026'] },
    { path: `${BASE}/awards/`, alts: ['African Union logo', 'Logo of the Formal Computing Laboratory (LIF), UQAC', 'VERIFAI 2026 logo'] },
  ];
  for (const c of cases) {
    test(`${c.path} : trois logos, même hauteur, texte alternatif`, async ({ page }) => {
      await page.goto(c.path);
      const logos = page.locator('.org-logo img');
      await expect(logos).toHaveCount(3);
      const alts = await logos.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt')));
      expect(alts).toEqual(c.alts);
      // chargés, locaux (aucune image externe) et de même hauteur
      await logos.evaluateAll(async (imgs) => {
        const all = imgs as HTMLImageElement[];
        all.forEach((i) => (i.loading = 'eager'));
        await Promise.all(all.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = () => r(null); }))));
      });
      const info = await logos.evaluateAll((imgs) => (imgs as HTMLImageElement[]).map((i) => ({ src: i.currentSrc, ok: i.naturalWidth > 0, h: Math.round(i.getBoundingClientRect().height), w: i.getBoundingClientRect().width, nw: i.naturalWidth, nh: i.naturalHeight })));
      for (const i of info) {
        expect(i.ok).toBe(true);
        expect(new URL(i.src).host).toBe('127.0.0.1:4321');
        // proportions respectées
        expect(Math.abs(i.w / i.h - i.nw / i.nh)).toBeLessThan(0.05);
      }
      expect(new Set(info.map((i) => i.h)).size).toBe(1);
    });

    test(`${c.path} : logos alignés avec le titre et sans débordement`, async ({ page, isMobile }) => {
      await page.goto(c.path);
      const awards = page.locator('article.award');
      const first = awards.first();
      const tile = first.locator('.org-logo');
      const title = first.locator('h3');
      const t = await tile.boundingBox();
      const h = await title.boundingBox();
      if (!t || !h) throw new Error('éléments introuvables');
      if (isMobile) {
        // sur mobile, le logo est au-dessus du titre, au même bord gauche : le texte n'est pas décalé
        expect(t.y + t.height).toBeLessThanOrEqual(h.y + 1);
        expect(Math.abs(t.x - h.x)).toBeLessThanOrEqual(1);
      } else {
        // sur ordinateur, le haut du logo est aligné avec le haut du titre
        expect(Math.abs(t.y - h.y)).toBeLessThanOrEqual(4);
        expect(t.x + t.width).toBeLessThanOrEqual(h.x);
      }
      // la colonne de texte démarre au même endroit pour toutes les distinctions
      const xs = await awards.locator('h3').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x)));
      if (!isMobile) expect(new Set(xs).size).toBe(1);
      else expect(new Set(xs).size).toBe(1);
    });
  }
});

test.describe("logos des établissements (page Formation)", () => {
  const cases = [
    {
      path: `${BASE}/fr/formation/`,
      alts: [
        "Logo de l'Université du Québec à Chicoutimi (UQAC)",
        "Logo du PAUSTI, Institut panafricain des sciences fondamentales, de la technologie et de l'innovation",
        "Logo de l'Institut universitaire de technologie (IUT) de Ngaoundéré",
        "Logo de l'Institut universitaire de technologie (IUT) de Ngaoundéré",
      ],
    },
    {
      path: `${BASE}/education/`,
      alts: [
        'Logo of the Université du Québec à Chicoutimi (UQAC)',
        'Logo of PAUSTI, Pan African University Institute for Basic Sciences, Technology and Innovation',
        'Logo of the Institut Universitaire de Technologie (IUT) Ngaoundéré',
        'Logo of the Institut Universitaire de Technologie (IUT) Ngaoundéré',
      ],
    },
  ];
  for (const c of cases) {
    test(`${c.path} : quatre logos locaux, même hauteur, texte alternatif`, async ({ page }) => {
      await page.goto(c.path);
      const logos = page.locator('.org-logo img');
      await expect(logos).toHaveCount(4);
      expect(await logos.evaluateAll((imgs) => imgs.map((i) => i.getAttribute('alt')))).toEqual(c.alts);
      await logos.evaluateAll(async (imgs) => {
        const all = imgs as HTMLImageElement[];
        all.forEach((i) => (i.loading = 'eager'));
        await Promise.all(all.map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = () => r(null); }))));
      });
      const info = await logos.evaluateAll((imgs) =>
        (imgs as HTMLImageElement[]).map((i) => {
          const r = i.getBoundingClientRect();
          return { src: i.currentSrc, ok: i.naturalWidth > 0, h: Math.round(r.height), ratio: r.width / r.height, nw: i.naturalWidth, nh: i.naturalHeight };
        }),
      );
      for (const i of info) {
        expect(i.ok).toBe(true);
        expect(new URL(i.src).host).toBe('127.0.0.1:4321');
        expect(Math.abs(i.ratio - i.nw / i.nh)).toBeLessThan(0.05);
      }
      expect(new Set(info.map((i) => i.h)).size).toBe(1);
    });

    test(`${c.path} : logo avant le titre, textes alignés`, async ({ page, isMobile }) => {
      await page.goto(c.path);
      const entries = page.locator('article.has-logo');
      await expect(entries).toHaveCount(4);
      const xs: number[] = [];
      for (let n = 0; n < 4; n++) {
        const tile = await entries.nth(n).locator('.org-logo').boundingBox();
        const title = await entries.nth(n).locator('h2').boundingBox();
        if (!tile || !title) throw new Error('éléments introuvables');
        if (isMobile) {
          expect(tile.y + tile.height).toBeLessThanOrEqual(title.y + 1);
          expect(Math.abs(tile.x - title.x)).toBeLessThanOrEqual(1);
        } else {
          expect(Math.abs(tile.y - title.y)).toBeLessThanOrEqual(8);
          expect(tile.x + tile.width).toBeLessThanOrEqual(title.x);
        }
        xs.push(Math.round(title.x));
      }
      expect(new Set(xs).size).toBe(1);
    });
  }
});

test('formation : le baccalauréat (2020 à 2021) précède le DUT (2018 à 2020)', async ({ page }) => {
  const school = 'Institut Universitaire de Technologie (IUT) Ngaoundéré';
  const ecole = 'Institut universitaire de technologie (IUT) de Ngaoundéré';
  for (const [path, expected] of [
    [
      `${BASE}/education/`,
      [
        ['Bachelor in Software Engineering', school, 'Ngaoundéré, Cameroon · 2020 to 2021'],
        ['Technical University Diploma in Computer Engineering', school, 'Ngaoundéré, Cameroon · 2018 to 2020'],
      ],
    ],
    [
      `${BASE}/fr/formation/`,
      [
        ['Baccalauréat en génie logiciel', ecole, 'Ngaoundéré, Cameroun · 2020 à 2021'],
        ['Diplôme universitaire de technologie en génie informatique', ecole, 'Ngaoundéré, Cameroun · 2018 à 2020'],
      ],
    ],
  ] as const) {
    await page.goto(path);
    const entries = page.locator('article.has-logo');
    await expect(entries).toHaveCount(4);
    for (const [i, lines] of expected.entries()) await expect(entries.nth(i + 2).locator('h2, p')).toHaveText([...lines]);
  }
});

test.describe('pied de page : icônes et liens', () => {
  for (const [path, email] of [
    [`${BASE}/fr/`, 'Courriel\u00A0: lioneltaklai@gmail.com'],
    [`${BASE}/`, 'Email: lioneltaklai@gmail.com'],
  ] as const) {
    const labels = [email, 'GitHub', 'LinkedIn', 'Google Scholar'];
    test(`${path} : quatre liens exacts, icônes de même taille masquées aux lecteurs d'écran`, async ({ page }) => {
      await page.goto(path);
      const links = page.locator('footer#contact a');
      await expect(links).toHaveCount(4);
      const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')));
      expect(hrefs).toEqual([
        'mailto:lioneltaklai@gmail.com',
        'https://github.com/Gamvou',
        'https://www.linkedin.com/in/leonel-gamvou-taklai-379b13294/',
        'https://scholar.google.ca/citations?user=hvEP3yQAAAAJ&hl=en',
      ]);
      const icons = page.locator('footer#contact a svg.footer-icon');
      await expect(icons).toHaveCount(4);
      for (let n = 0; n < 4; n++) {
        await expect(icons.nth(n)).toHaveAttribute('aria-hidden', 'true');
        await expect(links.nth(n)).toHaveText('');
        await expect(links.nth(n)).toHaveAttribute('aria-label', labels[n]!);
        await expect(links.nth(n)).toHaveAttribute('title', labels[n]!);
      }
      const sizes = await icons.evaluateAll((els) => els.map((e) => `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
      expect(new Set(sizes).size).toBe(1);
    });
  }
});

test("page Expérience : le logo de l'expérience de pigiste est affiché", async ({ page }) => {
  await page.goto(`${BASE}/fr/experience/`);
  const entry = page.locator('li', { hasText: 'Pigiste' }).first();
  await expect(entry.locator('img')).toHaveCount(1);
  expect(new URL(await entry.locator('img').evaluate((i) => (i as HTMLImageElement).currentSrc || i.getAttribute('src') || ''), 'http://x').pathname).toMatch(/logements-etudiants/);
});

test.describe('liens sans soulignement hors de l\'en-tête', () => {
  for (const path of [`${BASE}/`, `${BASE}/fr/`, `${BASE}/research/`, `${BASE}/fr/recherche/`, `${BASE}/fr/projets/norlease/`]) {
    test(`${path} : aucun lien ni élément cliquable souligné dans le contenu et le pied de page`, async ({ page }) => {
      await page.goto(path);
      const bad = await page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('main a, footer a, main summary, main button'));
        return els
          .filter((e) => getComputedStyle(e).textDecorationLine.includes('underline'))
          .map((e) => e.textContent?.trim().slice(0, 40));
      });
      expect(bad).toEqual([]);
      // les liens restent reconnaissables : couleur d'accent et graisse d'au moins 600
      const weights = await page.locator('main a:not(.btn), footer a').evaluateAll((els) => els.map((e) => Number(getComputedStyle(e).fontWeight)));
      for (const w of weights) expect(w).toBeGreaterThanOrEqual(600);
    });
  }
});

test.describe('modale du PDF ISO/IEC 23053', () => {
  for (const path of [`${BASE}/`, `${BASE}/fr/`]) {
    test(`${path} : ouverture, fermetures, focus et défilement`, async ({ page, request }) => {
      await page.goto(path);
      const link = page.locator('a[data-pdf-open]');
      const dialog = page.locator('dialog.pdf-dialog');
      await expect(link).toHaveAttribute('href', `${BASE}/documents/ISO_model.pdf`);
      expect((await request.get(`${BASE}/documents/ISO_model.pdf`)).headers()['content-type']).toContain('pdf');
      const overflow = () => page.evaluate(() => getComputedStyle(document.documentElement).overflow);
      for (const close of [
        () => dialog.locator('[data-pdf-close]').click(),
        () => page.keyboard.press('Escape'),
        () => page.mouse.click(2, 2),
      ]) {
        await link.click();
        await expect(dialog).toBeVisible();
        await expect(dialog).toContainText(path.endsWith('/fr/') ? "Adapté de l'ISO/IEC 23053" : 'Adapted from ISO/IEC 23053');
        expect(await overflow()).toBe('hidden');
        await close();
        await expect(dialog).toBeHidden();
        await expect(link).toBeFocused();
        expect(await overflow()).not.toBe('hidden');
      }
    });
  }
});
