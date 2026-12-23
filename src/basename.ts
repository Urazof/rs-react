// The path prefix the app is served under: Vite's --base (import.meta.env.BASE_URL) without the trailing slash.
// Locally BASE_URL is "/", so the prefix is empty; on GitHub Pages it is e.g. "/rs-react/routing".
export function getBasename(): string {
  return import.meta.env.BASE_URL.replace(/\/$/u, '');
}

// Cuts the prefix off a full pathname. The router adds the prefix itself to every redirect target,
// so a redirect built from request.url must be prefix-free or the prefix is doubled.
export function stripBasename(pathname: string): string {
  const basename = getBasename();
  if (basename && (pathname === basename || pathname.startsWith(`${basename}/`))) {
    return pathname.slice(basename.length) || '/';
  }
  return pathname;
}
