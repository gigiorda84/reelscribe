export function isValidInstagramUrl(url: string): boolean {
  const instagramPatterns = [
    /^https?:\/\/(www\.)?instagram\.com\/reel\/[A-Za-z0-9_-]+/,
    /^https?:\/\/(www\.)?instagram\.com\/p\/[A-Za-z0-9_-]+/,
    /^https?:\/\/(www\.)?instagram\.com\/reels\/[A-Za-z0-9_-]+/,
  ];
  return instagramPatterns.some((pattern) => pattern.test(url));
}

export function extractReelId(url: string): string | null {
  const match = url.match(/\/(reel|p|reels)\/([A-Za-z0-9_-]+)/);
  return match ? match[2] : null;
}
