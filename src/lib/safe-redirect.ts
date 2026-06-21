/** Allow only same-origin relative paths (blocks open redirects). */
export function getSafeRedirectPath(
  next: string | null | undefined,
  fallback: string
): string {
  if (!next) return fallback;

  if (
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.includes("\\") ||
    next.includes("://")
  ) {
    return fallback;
  }

  return next;
}
