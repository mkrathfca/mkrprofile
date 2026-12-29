export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Normalises a user supplied URL. Only http(s) URLs and in-page anchors are
 * accepted so a typo can never turn into a broken or unsafe link.
 */
export function safeHref(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  if (value.startsWith("#") || value.startsWith("/") || value.startsWith("mailto:")) {
    return value;
  }
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Returns "you@example.com" for a non-empty, plausible email address. */
export function safeEmail(raw: string): string | null {
  const value = raw.trim().replace(/^mailto:/i, "");
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return null;
  return value;
}
