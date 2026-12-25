# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Static personal portfolio site for Leonel Gamvou Tak-lai (MSc CS, UQAC; AI/ML V&V). Plain HTML + one shared CSS file — no build step, package manager, linter, or tests. To preview, open `index.html` in a browser (or serve the folder, e.g. `python -m http.server`). Deployment is GitHub Pages from the `main` branch (see README.md).

## Commands

- `npm ci` then `npx playwright install chromium` — one-time setup.
- `npm test` — runs `lint:html` then `test:e2e`.
- `npm run lint:html` — html-validate on `*.html` (rules in `.htmlvalidate.json`, `recommended` preset).
- `npm run test:e2e` — Playwright (`playwright.config.js`, tests in `tests/`). It starts `http-server` on 127.0.0.1:8080 itself and runs each page in `desktop` and `mobile` projects, checking: HTTP 200, no console/page errors, no broken `<img>`, no broken internal links. External requests (Google Fonts) are stubbed.
- Single test: `npx playwright test -g projects --project=mobile`.
- CI: `.github/workflows/test.yml` runs `npm test` on every pull request. When adding a page, add its name to the `pages` array in `tests/pages.spec.js`.

## Architecture

- Five pages, each a standalone HTML file: `index.html` (About), `publications.html`, `projects.html`, `education.html`, `experience.html`.
- `style.css` is the single shared stylesheet (design tokens in `:root`: `--serif/--mono/--sans`, `--ink*`, `--bg*`, `--accent`). Fonts load from Google Fonts via `<link>` in each page's `<head>`.
- The nav bar, `<head>` block, and the small inline `<script>` (mobile nav toggle via `#navToggle` / `#navLinks`) are **duplicated in every page**. Any nav or head change must be applied to all five files, and the `active` class on the nav link must match the page.
- Assets (logos, photo, PDF) live flat in the repo root and are referenced by relative path (e.g. `logo.jpg` favicon/nav logo, `leonel.JPG` profile photo, `*_logo.*` company/university logos used in experience/education).

## Git workflow

- Always work on a branch. Never commit or push directly to `main`.
- Never merge a pull request without the user's explicit go-ahead.

## Notes

- README.md is a leftover template guide: its placeholders (`Your Full Name`, `data/photo.jpg`, `data/logos/`) are already filled in, and assets are in the root, not `data/`. Don't follow its paths.
- Keep `style.css` named as is; every page links to it.
