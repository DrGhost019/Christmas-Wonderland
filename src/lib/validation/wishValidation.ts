import { WISH_LIMITS } from "@/lib/constants/eventSchedule";
import { GIFT_STYLE_IDS } from "@/lib/constants/giftStyles";
import type { GiftStyleId } from "@/types/gift";

export interface WishValidationResult {
  valid: boolean;
  displayName: string;
  wishText: string;
  errorField?: "displayName" | "wishText" | "giftStyle";
  errorMessage?: string;
}

const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/;
const HTML_OR_SCRIPT_REGEX = /<\s*\/?\s*[a-z!]|javascript:|on\w+\s*=/i;

/** Sanitizes outer whitespace while preserving the visitor's intended prose. */
export function sanitizeWishField(value: string): string {
  return value.trim().replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n");
}

/** Validates first name, wish text, length limits, and injection patterns. */
export function validateWishFields(
  rawDisplayName: string,
  rawWishText: string,
  giftStyle: string
): WishValidationResult {
  const displayName = sanitizeWishField(rawDisplayName).replace(/\s+/g, " ");
  const wishText = sanitizeWishField(rawWishText);

  if (!GIFT_STYLE_IDS.includes(giftStyle as GiftStyleId)) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "giftStyle",
      errorMessage: "Please select a valid gift box style.",
    };
  }

  if (displayName.length < WISH_LIMITS.NAME_MIN) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "displayName",
      errorMessage: `Please enter your first name (at least ${WISH_LIMITS.NAME_MIN} characters).`,
    };
  }

  if (displayName.length > WISH_LIMITS.NAME_MAX) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "displayName",
      errorMessage: `First name must be ${WISH_LIMITS.NAME_MAX} characters or fewer.`,
    };
  }

  if (CONTROL_CHAR_REGEX.test(displayName) || HTML_OR_SCRIPT_REGEX.test(displayName)) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "displayName",
      errorMessage: "First name contains unsupported characters.",
    };
  }

  if (wishText.length < WISH_LIMITS.WISH_MIN) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "wishText",
      errorMessage: `Your wish must be at least ${WISH_LIMITS.WISH_MIN} characters long.`,
    };
  }

  if (wishText.length > WISH_LIMITS.WISH_MAX) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "wishText",
      errorMessage: `Your wish must be ${WISH_LIMITS.WISH_MAX} characters or fewer.`,
    };
  }

  if (CONTROL_CHAR_REGEX.test(wishText) || HTML_OR_SCRIPT_REGEX.test(wishText)) {
    return {
      valid: false,
      displayName,
      wishText,
      errorField: "wishText",
      errorMessage: "Wishes must be plain text without HTML or script markup.",
    };
  }

  return { valid: true, displayName, wishText };
}
