import { routeUrl, type Locale, type RouteKey } from '../i18n/routes';

/** Page de redirection statique : GitHub Pages ne sait pas émettre de redirection HTTP. */
export function redirectTo(locale: Locale, key: RouteKey, site: URL | undefined, slug?: string): Response {
  const path = routeUrl(locale, key, slug);
  const absolute = new URL(path, site).href;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${absolute}">
<script>location.replace(${JSON.stringify(path)} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${path}">
</head>
<body>
<p><a href="${path}">${absolute}</a></p>
</body>
</html>
`;
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
