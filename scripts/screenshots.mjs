// Captures de contrôle : node scripts/screenshots.mjs <dossier de sortie> [url de base] [préfixe de chemin]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const out = process.argv[2] ?? 'captures';
const origin = process.argv[3] ?? 'http://127.0.0.1:4321';
const base = process.argv[4] ?? '/leonelgamvou';
const pages = (process.argv[5] ?? '/,/projets/,/projets/norlease/,/experience/,/recherche/,/formation/,/distinctions/,/en/,/en/research/').split(',');
const sizes = [
  { name: '360', width: 360, height: 780 },
  { name: '768', width: 768, height: 1024 },
  { name: '1280', width: 1280, height: 800 },
  { name: '1920', width: 1920, height: 1080 },
];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
for (const scheme of ['light', 'dark']) {
  for (const size of sizes) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    for (const p of pages) {
      await page.goto(`${origin}${base}${p}`, { waitUntil: 'networkidle' });
      const slug = p.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home';
      await page.screenshot({ path: `${out}/${slug}-${size.name}-${scheme}.png`, fullPage: true });
    }
    await ctx.close();
  }
}
await browser.close();
console.log('ok');
