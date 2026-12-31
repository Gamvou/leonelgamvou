# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Bilingual personal portfolio of Leonel Gamvou Tak-lai (MSc CS, UQAC; V&V of AI systems and production web development). Astro 7 static output, strict TypeScript (TypeScript 6: `@astrojs/check` does not accept 7 yet), Tailwind CSS 4 via `@tailwindcss/vite`. English is the default language at the site root, French lives under `/fr/`. Deployed to GitHub Pages at `https://gamvou.github.io/leonelgamvou/` (`site` and `base: '/leonelgamvou'` in `astro.config.mjs`). README.md (in French) documents how to add a scholarship, project, publication, experience or page.

## Commands

- `npm ci` then `npx playwright install chromium` — one-time setup.
- `npm run dev` / `npm run build` / `npm run preview` (preview serves `dist/` on 127.0.0.1:4321 under `/leonelgamvou/`).
- `npm test` — `astro check`, `astro build`, `html-validate` on `dist/`, then Playwright (desktop and mobile projects) against `astro preview`.
- `npm run lighthouse` — mobile Lighthouse on the build; fails below 95 in any category.
- Single test: `npx playwright test -g "axe" --project=mobile`.
- CI: `.github/workflows/test.yml` runs `npm test` and Lighthouse on every pull request. `deploy.yml` deploys with `withastro/action` on push to `main` only. GitHub Pages source must be "GitHub Actions".
- Never disable a lint, axe or test rule to get green; fix the cause.

## Architecture

- Content lives in typed collections (`src/content.config.ts`, Zod schemas, `.strict()`): `projects`, `experience`, `education`, `publications`, `awards`, `pages`. One YAML file per entry and per language in `fr/` and `en/`; `inLocale()` in `src/lib/content.ts` throws if the two languages do not have the same files. No content text is written in pages or components. UI labels are in `src/i18n/ui.ts`.
- `src/views/*View.astro` render each page for a locale; `src/pages/**` are thin route files. Routes and base handling are in `src/i18n/routes.ts`: always build links with `routeUrl()` / `assetUrl()` so `base` is respected, and compute the active nav link from the URL (`activeKey`).
- Layout, header, footer, `<head>`, theme script and JSON-LD exist once (`src/layouts/BaseLayout.astro`, `src/components/Site*.astro`). The hero (photo, name, links) is only on the home page.
- Old URLs `experience.html`, `projects.html`, `education.html`, `publications.html` are static endpoints (`src/pages/*.html.ts`) producing meta-refresh redirect pages to the English pages; `src/pages/[...legacy].astro` does the same for the former `/en/...` and root French addresses (also excluded from the sitemap in `astro.config.mjs`). The slides PDF stays at `public/Gamvou_Presentation_Workshop_VERIFAI.pdf`.
- Design tokens (colors for light and dark) are CSS variables in `src/styles/global.css`. Accent color is only for links, buttons and the signature lifecycle diagram (`LifecycleDiagram.astro`).
- When adding a page, add its URL pair to `tests/pages.ts`.

## Writing rules

- Never invent a figure, date, technology, result or testimonial. If a fact is missing, ask or omit it; no placeholder text in the published site.
- French uses non-breaking spaces before `: ; ! ? % $` (applied at render time by `typo()`); no em dashes; avoid the banned phrases listed in `tests/behaviour.spec.ts`.
- Facts withheld on purpose (the test `faits écartés ou à ne pas publier` enforces them): the private landlord's name, the SODECOTON user figures, the Customer Revenue project, unverified ACM Computing Surveys claim.

## Git workflow

- Always work on a branch. Never commit or push directly to `main`.
- Never merge a pull request without the user's explicit go-ahead.
