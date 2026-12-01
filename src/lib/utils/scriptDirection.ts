const PERSIAN_ARABIC_REGEX = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

/** Returns true if the given text contains Persian/Arabic script characters. */
export function containsPersianScript(text: string): boolean {
  return PERSIAN_ARABIC_REGEX.test(text);
}

/**
 * Returns the appropriate direction and CSS font class for visitor-authored
 * wish text, display names, and signatures (Dima Shekasteh for Persian,
 * Moduley for English) without altering the rest of the site typography.
 */
export function getWishTypographyProps(text: string): {
  dir: "rtl" | "ltr";
  fontClass: string;
} {
  if (containsPersianScript(text)) {
    return { dir: "rtl", fontClass: "font-wish-fa" };
  }
  return { dir: "ltr", fontClass: "font-wish-en" };
}
