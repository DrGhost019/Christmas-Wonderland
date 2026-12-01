export interface NormalizedModerationView {
  /** Word-separated normalized string (punctuation converted to spaces). */
  spaced: string;
  /** Space-separated tokens after leetspeak & repeated-char normalization. */
  tokens: string[];
  /** Tokens produced by merging runs of 1-character split-letter obfuscation (e.g. "f u c k"). */
  mergedSplitTokens: string[];
  /** Continuous alphanumeric string per space-free chunk for phrase checks. */
  compactText: string;
}

const PERSIAN_CHAR_MAP: Record<string, string> = {
  "ي": "ی",
  "ى": "ی",
  "ئ": "ی",
  "ك": "ک",
  "ة": "ه",
  "ۀ": "ه",
  "أ": "ا",
  "إ": "ا",
  "آ": "ا",
  "ٱ": "ا",
  "ؤ": "و",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

const LATIN_LEET_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  "$": "s",
  "!": "i",
};

/** Strips diacritics, ZWNJ, tatweel, and normalizes Arabic/Persian variants. */
export function unifyScriptCharacters(raw: string): string {
  let out = raw.toLowerCase().normalize("NFKC");
  // Remove Arabic/Persian harakat, tatweel (ـ), and zero-width characters
  out = out.replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\uFEFF]/g, "");

  let mapped = "";
  for (const ch of out) {
    mapped += PERSIAN_CHAR_MAP[ch] ?? ch;
  }
  return mapped;
}

/**
 * Collapses runs of 3+ identical characters down to 1 character for moderation matching,
 * and also emits a 2-char collapsed form if needed by callers.
 */
function collapseRepeatedChars(token: string, maxRepeat = 1): string {
  const pattern = maxRepeat === 1 ? /(.)\1+/g : /(.)\1{2,}/g;
  const replacement = maxRepeat === 1 ? "$1" : "$1$1";
  return token.replace(pattern, replacement);
}

/** Applies Latin leetspeak mapping only on tokens containing Latin letters/digits. */
function normalizeLatinLeetspeak(token: string): string {
  if (!/[a-z0-9@$!]/.test(token)) return token;
  let out = "";
  for (const ch of token) {
    out += LATIN_LEET_MAP[ch] ?? ch;
  }
  return out;
}

/**
 * Normalizes text exclusively for moderation checking without altering the
 * original user-submitted text stored for display.
 */
export function normalizeForModeration(rawText: string): NormalizedModerationView {
  const unified = unifyScriptCharacters(rawText);

  // Strip intra-word obfuscation punctuation like f.u.c.k or ک-و-ن when flanked by letters
  const deobfuscatedPunct = unified.replace(
    /([\p{L}\p{N}])[\._\-*+~`'"|]+(?=[\p{L}\p{N}])/gu,
    "$1"
  );

  // Replace remaining non-letter/non-number characters with spaces
  const spaced = deobfuscatedPunct
    .replace(/[^\p{L}\p{N}@$!]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");

  const rawTokens = spaced ? spaced.split(" ") : [];

  const normalizedTokens: string[] = [];
  for (const rawTok of rawTokens) {
    const leet = normalizeLatinLeetspeak(rawTok);
    const stripped = leet.replace(/[^\p{L}\p{N}]/gu, "");
    if (!stripped) continue;
    normalizedTokens.push(collapseRepeatedChars(stripped, 2));
    const single = collapseRepeatedChars(stripped, 1);
    if (single !== normalizedTokens[normalizedTokens.length - 1]) {
      normalizedTokens.push(single);
    }
  }

  // Merge consecutive short-fragment tokens (length <= 2, e.g., "f u c k", "fu ck", "کو ن")
  const mergedSplitTokens: string[] = [];
  let splitRun = "";
  let splitCount = 0;

  for (const rawTok of rawTokens) {
    const clean = normalizeLatinLeetspeak(rawTok).replace(/[^\p{L}\p{N}]/gu, "");
    if (clean.length >= 1 && clean.length <= 2) {
      splitRun += clean;
      splitCount++;
    } else {
      if (splitCount >= 2 && splitRun.length >= 3) {
        mergedSplitTokens.push(collapseRepeatedChars(splitRun, 1));
      }
      splitRun = "";
      splitCount = 0;
    }
  }
  if (splitCount >= 2 && splitRun.length >= 3) {
    mergedSplitTokens.push(collapseRepeatedChars(splitRun, 1));
  }

  const compactText = normalizedTokens.join("");

  return {
    spaced,
    tokens: normalizedTokens,
    mergedSplitTokens,
    compactText,
  };
}
