// Root-absolute app paths ("/search", "/images/...") get the deploy base, so
// one build works at "/" (dev, e2e) and under a subpath (the Pages demo, where
// BASE_URL is "/frontend-architecture/<app>/"). Other URLs pass through.
export function withBase(path: string): string {
  return path.startsWith("/") && !path.startsWith("//")
    ? import.meta.env.BASE_URL + path.slice(1)
    : path;
}
