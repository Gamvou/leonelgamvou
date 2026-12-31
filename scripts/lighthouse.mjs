// Lighthouse mobile sur la version compilée : node scripts/lighthouse.mjs (après `npm run build`).
import { preview } from 'astro';
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse from 'lighthouse';

const origin = 'http://127.0.0.1:4322';
const base = '/leonelgamvou';
const pages = ['/', '/fr/', '/fr/projets/norlease/', '/projects/student-housing-platform/', '/fr/recherche/', '/research/', '/experience/', '/fr/formation/', '/fr/distinctions/'];
const threshold = 0.95;
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];

const server = await preview({ root: '.', server: { host: '127.0.0.1', port: 4322 }, logLevel: 'silent' });
try {
  const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
  mkdirSync('lighthouse-report', { recursive: true });
  let failed = false;
  const rows = [];
  for (const path of pages) {
    const result = await lighthouse(`${origin}${base}${path}`, { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: categories, blockedUrlPatterns: ['*://gc.zgo.at/*', '*://*.goatcounter.com/*'] });
    const lhr = result?.lhr;
    if (!lhr) throw new Error(`Pas de résultat pour ${path}`);
    const scores = Object.fromEntries(Object.entries(lhr.categories).map(([k, v]) => [k, v.score ?? 0]));
    rows.push({ path, ...scores });
    if (Object.values(scores).some((s) => s < threshold)) failed = true;
    writeFileSync(`lighthouse-report/${path.replace(/\W+/g, '_')}.json`, JSON.stringify(lhr));
  }
  await chrome.kill();
  console.table(rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) : v]))));
  if (failed) {
    console.error(`Au moins une catégorie est sous ${threshold * 100}.`);
    process.exitCode = 1;
  }
} finally {
  await server.stop();
}
