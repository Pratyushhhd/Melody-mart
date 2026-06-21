export const ALLOWED_IMAGE_HOSTS = [
  "images.unsplash.com",
  "musicgallery.com.np",
  "www.musicgallery.com.np",
] as const;

export function getImageHostname(url: string): string | null {
  try {
    return new URL(url).hostname;
  } catch {
    return null;
  }
}

export function isAllowedImageHost(url: string): boolean {
  const hostname = getImageHostname(url);
  if (!hostname) return false;
  return ALLOWED_IMAGE_HOSTS.includes(
    hostname as (typeof ALLOWED_IMAGE_HOSTS)[number]
  );
}
