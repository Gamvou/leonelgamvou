export const locales = ['fr', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'fr';

export type RouteKey = 'home' | 'projects' | 'experience' | 'research' | 'education' | 'awards';
export const navKeys: Exclude<RouteKey, 'home'>[] = ['projects', 'experience', 'research', 'education', 'awards'];

const segments: Record<Locale, Record<RouteKey, string>> = {
  fr: { home: '', projects: 'projets', experience: 'experience', research: 'recherche', education: 'formation', awards: 'distinctions' },
  en: { home: 'en', projects: 'en/projects', experience: 'en/experience', research: 'en/research', education: 'en/education', awards: 'en/awards' },
};

const base = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Chemin absolu (base incluse) d'une ressource publique, par exemple un PDF. */
export function assetUrl(path: string): string {
  return `${base}/${path.replace(/^\//, '')}`;
}

/** Chemin absolu (base incluse) d'une page. */
export function routeUrl(locale: Locale, key: RouteKey, slug?: string, hash?: string): string {
  const seg = segments[locale][key];
  let path = `${base}/${seg ? `${seg}/` : ''}`;
  if (slug) path += `${slug}/`;
  return hash ? `${path}#${hash}` : path;
}

export const notFoundPath = (): string => `${base}/404.html`;

function relative(pathname: string): string {
  const withoutBase = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return withoutBase.replace(/^\/+|\/+$/g, '');
}

export function localeOf(pathname: string): Locale {
  const rel = relative(pathname);
  return rel === 'en' || rel.startsWith('en/') ? 'en' : 'fr';
}

/** Clé du lien actif du menu, calculée à partir de l'URL. */
export function activeKey(pathname: string): RouteKey | undefined {
  const rel = relative(pathname);
  if (rel === '' || rel === 'en') return 'home';
  for (const locale of locales) {
    for (const key of navKeys) {
      const seg = segments[locale][key];
      if (rel === seg || rel.startsWith(`${seg}/`)) return key;
    }
  }
  return undefined;
}
