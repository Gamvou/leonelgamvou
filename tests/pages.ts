export const BASE = '/leonelgamvou';

/** Toutes les pages du site, par paire FR / EN. */
export const pairs = [
  { fr: '/fr/', en: '/' },
  { fr: '/fr/projets/', en: '/projects/' },
  { fr: '/fr/projets/norlease/', en: '/projects/norlease/' },
  { fr: '/fr/projets/logements-etudiants/', en: '/projects/student-housing-platform/' },
  { fr: '/fr/projets/tests-par-paires/', en: '/projects/pairwise-test-generator/' },
  { fr: '/fr/experience/', en: '/experience/' },
  { fr: '/fr/recherche/', en: '/research/' },
  { fr: '/fr/formation/', en: '/education/' },
  { fr: '/fr/distinctions/', en: '/awards/' },
] as const;

export const allPages = pairs.flatMap((p) => [
  { name: `fr ${p.fr}`, path: `${BASE}${p.fr}`, lang: 'fr' as const, other: `${BASE}${p.en}` },
  { name: `en ${p.en}`, path: `${BASE}${p.en}`, lang: 'en' as const, other: `${BASE}${p.fr}` },
]);

export const redirects = [
  { from: `${BASE}/experience.html`, to: `${BASE}/experience/` },
  { from: `${BASE}/projects.html`, to: `${BASE}/projects/` },
  { from: `${BASE}/education.html`, to: `${BASE}/education/` },
  { from: `${BASE}/publications.html`, to: `${BASE}/research/` },
  { from: `${BASE}/en/`, to: `${BASE}/` },
  { from: `${BASE}/en/projects/`, to: `${BASE}/projects/` },
  { from: `${BASE}/en/projects/norlease/`, to: `${BASE}/projects/norlease/` },
  { from: `${BASE}/en/projects/student-housing-platform/`, to: `${BASE}/projects/student-housing-platform/` },
  { from: `${BASE}/en/projects/pairwise-test-generator/`, to: `${BASE}/projects/pairwise-test-generator/` },
  { from: `${BASE}/en/experience/`, to: `${BASE}/experience/` },
  { from: `${BASE}/en/research/`, to: `${BASE}/research/` },
  { from: `${BASE}/en/education/`, to: `${BASE}/education/` },
  { from: `${BASE}/en/awards/`, to: `${BASE}/awards/` },
  { from: `${BASE}/projets/`, to: `${BASE}/fr/projets/` },
  { from: `${BASE}/projets/norlease/`, to: `${BASE}/fr/projets/norlease/` },
  { from: `${BASE}/projets/logements-etudiants/`, to: `${BASE}/fr/projets/logements-etudiants/` },
  { from: `${BASE}/projets/tests-par-paires/`, to: `${BASE}/fr/projets/tests-par-paires/` },
  { from: `${BASE}/recherche/`, to: `${BASE}/fr/recherche/` },
  { from: `${BASE}/formation/`, to: `${BASE}/fr/formation/` },
  { from: `${BASE}/distinctions/`, to: `${BASE}/fr/distinctions/` },
];
