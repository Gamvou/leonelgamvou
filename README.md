# Portfolio de Leonel Gamvou Tak-lai

Site personnel bilingue (anglais à la racine, français sous `/fr/`) de Leonel Gamvou Tak-lai, étudiant à la maîtrise en informatique à l'UQAC. Il présente ses recherches sur la vérification et la validation des systèmes d'IA, ses projets web en production, son parcours et ses distinctions.

Publié sur GitHub Pages : <https://gamvou.github.io/leonelgamvou/>

## Technologies

Astro 7 (sortie statique), TypeScript strict (TypeScript 6, car `@astrojs/check` n'accepte pas encore la version 7), Tailwind CSS 4, polices Fontsource hébergées localement (Manrope, Inter, Geist Mono), images optimisées avec `astro:assets`. Aucun framework JavaScript : le site se lit et se navigue sans JavaScript.

## Commandes

Node 22.23 ou plus récent (Node 24 en CI).

```sh
npm ci
npx playwright install chromium   # une seule fois
npm run dev                       # serveur de développement
npm run build                     # compile dans dist/
npm run preview                   # sert dist/ sur http://127.0.0.1:4321/leonelgamvou/
npm test                          # astro check, compilation, html-validate, Playwright (dont axe)
npm run lighthouse                # Lighthouse mobile sur dist/ (échoue sous 95)
```

`npm test` compile le site avant de le tester. Playwright tourne en versions ordinateur et mobile : erreurs de console, images et liens cassés, liens qui ignorent la base `/leonelgamvou`, `hreflang`, données structurées, axe (WCAG 2.2 AA, thèmes clair et sombre), absence de défilement horizontal à 360, 768, 1280 et 1920 px, zones tactiles de 44 px, menu au clavier, changement de langue, redirections des anciennes adresses, lecture sans JavaScript, formules proscrites.

## Structure

```
src/content/        un fichier YAML par entrée et par langue (fr/ et en/), validé par src/content.config.ts
  projects/ experience/ education/ publications/ awards/
  pages/fr.yaml, en.yaml   textes de chaque page (accueil, introductions, titres, descriptions)
src/data/site.ts    nom, courriel, liens (GitHub, LinkedIn, Scholar), mesure d'audience
src/i18n/           routes.ts (adresses EN/FR, langue par défaut, base, lien actif), ui.ts (libellés de l'interface)
src/layouts/        BaseLayout : <head>, SEO, hreflang, thème, lien d'évitement
src/components/     en-tête, pied de page, schéma du cycle de vie, publication, projet, portrait
src/views/          une vue par page, partagée par le français et l'anglais
src/pages/          fichiers de routes minces (anglais à la racine, français dans fr/) et redirections
public/             PDF des diapositives (même adresse qu'avant) et og.png
tests/, scripts/    Playwright, Lighthouse, captures, génération de og.png
```

Les deux versions d'une entrée doivent exister : la compilation échoue si un fichier manque dans une langue. Aucun texte de contenu n'est écrit dans les pages : tout vient des fichiers YAML.

## Ajouter du contenu

Dans chaque cas, créer le même nom de fichier dans `fr/` et `en/`. Le schéma refuse les champs inconnus et signale les champs manquants.

- **Bourse ou financement** : `src/content/awards/<langue>/<nom>.yaml` avec `kind: funding`, `order`, `name`, `org`, `program`, `period`, `amount`, `description`. Pour afficher le logo de l'organisme (bourses et formations) : `logo` (clé déclarée dans `src/components/OrgLogo.astro`) et `logoAlt` (texte alternatif dans la langue de la page) ; déposer le fichier officiel dans `src/assets/logos/orgs/` et noter sa source dans `SOURCES.md` du même dossier. Ne jamais redessiner ni recolorer un logo. Pour une communication scientifique, `kind: talk` (champ `publication` : ancre de la publication liée). Pour une attestation, `kind: certification` avec titre, organisme, date et lien de vérification : la section « Attestations et certifications » n'apparaît que si une entrée existe.
- **Projet** : `src/content/projects/<langue>/<nom>.yaml`. `urlSlug` est le segment d'adresse (il peut différer entre les langues). `featured` reste accepté par le schéma mais n'a plus d'effet : l'accueil n'affiche pas de projets. `problem` et `contribution` sont obligatoires et s’affichent sur la carte du projet. `decisions[].reason` et `constraints` sont facultatifs et ne s'affichent que s'ils sont remplis. Ne rien inventer : un champ sans fait vérifié se laisse vide.
- **Publication** : `src/content/publications/<langue>/<nom>.yaml` avec `anchor`, `date` (AAAA-MM). N'ajouter `doi` et `journal` (volume, numéro) que s'ils sont vérifiés. Les données structurées `ScholarlyArticle` en découlent.
- **Expérience** : `src/content/experience/<langue>/<nom>.yaml`. `projectSlug` est le nom de fichier d'un projet (sans langue) : il crée le lien vers l'étude de cas. Les logos disponibles sont listés dans `src/components/Logo.astro`.
- **Formation** : `src/content/education/<langue>/<nom>.yaml`.
- **Nouvelle page** : ajouter la clé dans `src/i18n/routes.ts`, un libellé dans `src/i18n/ui.ts`, le bloc de textes dans `src/content/pages/*.yaml` (et son schéma), une vue dans `src/views/` et deux fichiers de route dans `src/pages/`. Ajouter la paire d'adresses dans `tests/pages.ts`.

L'image de partage `public/og.png` se régénère avec `node scripts/make-og.mjs`.

## Mesure d'audience

Les visites sont comptées avec [GoatCounter](https://www.goatcounter.com/), sans cookie et sans bandeau de consentement. Le compteur est `leonelgamvou` (`leonelgamvou.goatcounter.com`), réglé dans `src/data/site.ts` :

```ts
analytics: { provider: 'goatcounter', code: 'leonelgamvou' },
```

`BaseLayout.astro` insère le script `https://gc.zgo.at/count.js` une seule fois sur chaque page française et anglaise, ainsi que sur la page 404. Les pages de redirection des anciennes adresses ne le chargent pas : la visite est comptée sur la page de destination. Mettre `analytics: undefined` désactive le suivi.

Les tests n'envoient aucune visite au vrai compteur : `tests/fixtures.ts` répond localement, à vide, à toute requête vers `gc.zgo.at` ou `*.goatcounter.com`, et `scripts/lighthouse.mjs` bloque ces adresses. Dans les tests, utiliser `test` et `newContext` de `tests/fixtures.ts` (et non `@playwright/test` ou `browser.newContext()`). `tests/analytics.spec.ts` vérifie la présence unique du script sur chaque page.

## Langues et anciennes adresses

L'anglais est la langue par défaut, à la racine (`/leonelgamvou/`) ; le français est sous `/leonelgamvou/fr/`. `x-default` pointe vers l'anglais et aucune redirection ne dépend de la langue du navigateur.

Les redirections sont des pages statiques (balise `meta refresh`, adresse canonique et un court script qui conserve l'ancre), exclues du plan du site :

- `experience.html`, `projects.html`, `education.html`, `publications.html` mènent aux pages anglaises ;
- `/en/...` (ancienne version anglaise) mène à la même page à la racine (`src/pages/[...legacy].astro`) ;
- les anciennes adresses françaises (`/projets/...`, `/recherche/`, `/formation/`, `/distinctions/`) mènent à `/fr/...`. `/` et `/experience/` sont maintenant des pages anglaises, qui ont priorité.

L'adresse des PDF ne change pas, dont `/leonelgamvou/Gamvou_Presentation_Workshop_VERIFAI.pdf`.

## Déploiement

Le workflow `.github/workflows/deploy.yml` compile et publie le site à chaque push sur `main` (action officielle `withastro/action`). **Dans Settings → Pages, la source doit être « GitHub Actions »** et non « Deploy from a branch ». Le workflow `test.yml` s'exécute sur chaque pull request.

Le travail se fait toujours sur une branche, avec une pull request vers `main`.
