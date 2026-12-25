import { expect, test as base, type Browser, type BrowserContext, type BrowserContextOptions } from '@playwright/test';

/** Hôtes de GoatCounter : les tests ne doivent jamais envoyer de visite au vrai compteur. */
export const counterHosts = /^https:\/\/(gc\.zgo\.at|[a-z0-9-]+\.goatcounter\.com)\//;

/** Réponses vides, locales : le script et la requête de comptage ne quittent jamais la machine. */
export async function blockCounter(context: BrowserContext): Promise<BrowserContext> {
  await context.route(counterHosts, (route) => {
    const script = route.request().url().endsWith('/count.js');
    return route.fulfill({ status: script ? 200 : 204, contentType: script ? 'application/javascript' : 'text/plain', body: '' });
  });
  return context;
}

/** À utiliser à la place de `browser.newContext()` dans les tests. */
export const newContext = async (browser: Browser, options?: BrowserContextOptions): Promise<BrowserContext> => blockCounter(await browser.newContext(options));

export const test = base.extend({
  context: async ({ context }, use) => {
    await use(await blockCounter(context));
  },
});

export { expect };
