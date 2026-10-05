// A static export can't build a dynamic route with zero entries (e.g. no journal posts yet),
// so fall back to one placeholder slug whose page simply 404s.
export const PLACEHOLDER = "_";

export function slugParams(slugs: string[]): { slug: string }[] {
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: PLACEHOLDER }];
}
