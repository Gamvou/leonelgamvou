# Leonel Gamvou Tak-lai — Portfolio

Personal portfolio site of Leonel Gamvou Tak-lai, MSc Computer Science student at UQAC (Chicoutimi, Québec, Canada). His research covers trustworthy AI, verification & validation of AI/ML systems, and software testing.

It is a static site: plain HTML plus one shared stylesheet, with no build step and no runtime dependencies. Fonts load from Google Fonts.

## Pages

| File | Content |
|------|---------|
| `index.html` | About, research interests, recent news |
| `publications.html` | Research papers (with slides PDF for the VERIFAI workshop talk) |
| `projects.html` | Web platforms (Norlease, student housing and internship management) and AI/ML or testing projects |
| `education.html` | Academic background |
| `experience.html` | Internships and professional experience |
| `style.css` | Shared stylesheet (design tokens in `:root`). Don't rename: every page links to it. |

Images (`logo.jpg`, `leonel.JPG`, `*_logo.*`) and `Gamvou_Presentation_Workshop_VERIFAI.pdf` sit in the repo root and are referenced by relative path.

Each page repeats the `<head>` block, the nav bar and the small inline script for the mobile nav toggle. When you change any of these, change all five pages. The `active` class on the nav link must match the page.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```sh
python -m http.server
```

## Tests

Setup (once):

```sh
npm ci
npx playwright install chromium
```

```sh
npm test            # lint:html, then test:e2e
npm run lint:html   # html-validate on *.html (rules in .htmlvalidate.json)
npm run test:e2e    # Playwright, desktop and mobile projects
```

The Playwright suite (`tests/pages.spec.js`) starts `http-server` on `127.0.0.1:8080`. For each page it checks for HTTP 200, no console or page errors, no broken images and no broken internal links. Google Fonts requests are stubbed. When you add a page, add its file name to the `pages` array in that spec.

CI (`.github/workflows/test.yml`) runs `npm test` on every pull request.

## Deployment

The site is served by GitHub Pages from the `main` branch of `Gamvou/leonelgamvou`. Changes go through a branch and pull request. Don't commit directly to `main`.
