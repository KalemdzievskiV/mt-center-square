/**
 * Public URL for a stored image.
 *
 * Deliberately separate from `lib/images.ts`, which is `server-only` (it
 * touches the filesystem). Client components need this function too.
 */
export function imageUrl(filename: string): string {
  return `/api/images/${encodeURIComponent(filename)}`;
}
