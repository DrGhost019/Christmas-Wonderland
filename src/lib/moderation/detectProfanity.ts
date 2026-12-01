import type { ModerationResult } from "@/types/moderation";
import englishDict from "./english-profanity.json" with { type: "json" };
import finglishDict from "./finglish-profanity.json" with { type: "json" };
import { normalizeForModeration, unifyScriptCharacters } from "./normalizeText";
import persianDict from "./persian-profanity.json" with { type: "json" };

interface DictionarySet {
  words: string[];
  phrases: string[];
}

function buildWordSet(dict: DictionarySet): Set<string> {
  const set = new Set<string>();
  for (const w of dict.words) {
    const clean = unifyScriptCharacters(w).replace(/[^\p{L}\p{N}]/gu, "");
    if (clean) {
      set.add(clean);
      set.add(clean.replace(/(.)\1+/g, "$1"));
    }
  }
  return set;
}

function buildPhraseList(dict: DictionarySet): string[] {
  return dict.phrases
    .map((p) =>
      unifyScriptCharacters(p)
        .replace(/[^\p{L}\p{N}]/gu, "")
        .replace(/(.)\1+/g, "$1")
    )
    .filter(Boolean);
}

const PERSIAN_WORDS = buildWordSet(persianDict);
const ENGLISH_WORDS = buildWordSet(englishDict);
const FINGLISH_WORDS = buildWordSet(finglishDict);

const ALL_PHRASES = [
  ...buildPhraseList(persianDict),
  ...buildPhraseList(englishDict),
  ...buildPhraseList(finglishDict),
];

/**
 * Evaluates text against Persian, English, and Finglish profanity dictionaries
 * using token-boundary matching, split-letter merging, and phrase detection
 * to avoid Scunthorpe-style false positives on harmless substrings.
 */
export function detectProfanity(text: string): ModerationResult {
  const view = normalizeForModeration(text);
  const candidateTokens = [...view.tokens, ...view.mergedSplitTokens];

  for (const token of candidateTokens) {
    if (PERSIAN_WORDS.has(token)) {
      return { decision: "REJECTED", reasonCode: "PROFANITY_FA" };
    }
    if (ENGLISH_WORDS.has(token)) {
      return { decision: "REJECTED", reasonCode: "PROFANITY_EN" };
    }
    if (FINGLISH_WORDS.has(token)) {
      return { decision: "REJECTED", reasonCode: "PROFANITY_FINGLISH" };
    }
  }

  // Also check explicit multi-word abusive phrases concatenated cleanly
  const compactSingle = view.compactText.replace(/(.)\1+/g, "$1");
  for (const phrase of ALL_PHRASES) {
    if (compactSingle.includes(phrase)) {
      return { decision: "REJECTED", reasonCode: "ABUSIVE_PHRASE" };
    }
  }

  return { decision: "APPROVED", reasonCode: null };
}

/**
 * Combined WishModerationService check validating both displayName and wishText.
 */
export function moderateWishInput(
  displayName: string,
  wishText: string
): ModerationResult {
  const nameCheck = detectProfanity(displayName);
  if (nameCheck.decision === "REJECTED") {
    return nameCheck;
  }

  const wishCheck = detectProfanity(wishText);
  if (wishCheck.decision === "REJECTED") {
    return wishCheck;
  }

  return { decision: "APPROVED", reasonCode: null };
}
