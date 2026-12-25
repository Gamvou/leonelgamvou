export const BASE = '/leonelgamvou';

/** Toutes les pages du site, par paire FR / EN. */
export const pairs = [
  { fr: '/', en: '/en/' },
  { fr: '/projets/', en: '/en/projects/' },
  { fr: '/projets/norlease/', en: '/en/projects/norlease/' },
  { fr: '/projets/logements-etudiants/', en: '/en/projects/student-housing-platform/' },
  { fr: '/projets/tests-par-paires/', en: '/en/projects/pairwise-test-generator/' },
  { fr: '/experience/', en: '/en/experience/' },
  { fr: '/recherche/', en: '/en/research/' },
  { fr: '/formation/', en: '/en/education/' },
  { fr: '/distinctions/', en: '/en/awards/' },
] as const;

export const allPages = pairs.flatMap((p) => [
  { name: `fr ${p.fr}`, path: `${BASE}${p.fr}`, lang: 'fr' as const, other: `${BASE}${p.en}` },
  { name: `en ${p.en}`, path: `${BASE}${p.en}`, lang: 'en' as const, other: `${BASE}${p.fr}` },
]);

export const redirects = [
  { from: `${BASE}/experience.html`, to: `${BASE}/en/experience/` },
  { from: `${BASE}/projects.html`, to: `${BASE}/en/projects/` },
  { from: `${BASE}/education.html`, to: `${BASE}/en/education/` },
  { from: `${BASE}/publications.html`, to: `${BASE}/en/research/` },
];
