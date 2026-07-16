/**
 * Prefixes a root-relative path (e.g. "/favicon.svg") with the site's configured
 * base path (see `base` in astro.config.mjs — set for GitHub Pages, where the
 * app is served from a repo sub-path like /kanji-friend/ instead of /).
 */
export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const suffix = path.startsWith("/") ? path : `/${path}`;
  return `${base}${suffix}`;
}
