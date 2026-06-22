import { Language } from '@/types';

// ============================================================
// Language list — ISO 639-1 codes
// ============================================================
// Only includes languages reliably supported by BOTH:
//   1. Google Translate (unofficial gtx endpoint)
//   2. MyMemory Translation API (fallback)
//
// The 'auto' entry is a UI-only sentinel — it is NEVER passed
// directly to any translation API.  The translate service
// resolves it to a real code via detectLanguage() first.
// ============================================================

export const LANGUAGES: Language[] = [
  { code: 'auto', name: 'Detect Language' },

  // — Tier 1: Major world languages (best API support) —
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'ru', name: 'Russian' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },

  // — Tier 2: European & Asian languages —
  { code: 'tr', name: 'Turkish' },
  { code: 'pl', name: 'Polish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'sv', name: 'Swedish' },
  { code: 'da', name: 'Danish' },
  { code: 'fi', name: 'Finnish' },
  { code: 'el', name: 'Greek' },
  { code: 'cs', name: 'Czech' },
  { code: 'ro', name: 'Romanian' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'uk', name: 'Ukrainian' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ms', name: 'Malay' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'sk', name: 'Slovak' },
  { code: 'bg', name: 'Bulgarian' },
  { code: 'ca', name: 'Catalan' },
  { code: 'fa', name: 'Persian' },
  { code: 'he', name: 'Hebrew' },
  { code: 'no', name: 'Norwegian' },
  { code: 'sr', name: 'Serbian' },
  { code: 'hr', name: 'Croatian' },
  { code: 'lt', name: 'Lithuanian' },
  { code: 'sl', name: 'Slovenian' },
  { code: 'et', name: 'Estonian' },
  { code: 'lv', name: 'Latvian' },

  // — Tier 3: Additional supported languages —
  { code: 'sq', name: 'Albanian' },
  { code: 'mk', name: 'Macedonian' },
  { code: 'ga', name: 'Irish' },
  { code: 'cy', name: 'Welsh' },
  { code: 'mt', name: 'Maltese' },
  { code: 'is', name: 'Icelandic' },
  { code: 'tl', name: 'Filipino' },
  { code: 'af', name: 'Afrikaans' },
  { code: 'sw', name: 'Swahili' },
  { code: 'bn', name: 'Bengali' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'ur', name: 'Urdu' },
  { code: 'ne', name: 'Nepali' },
  { code: 'ka', name: 'Georgian' },
  { code: 'az', name: 'Azerbaijani' },
  { code: 'be', name: 'Belarusian' },
  { code: 'bs', name: 'Bosnian' },
  { code: 'gl', name: 'Galician' },
  { code: 'eo', name: 'Esperanto' },
  { code: 'eu', name: 'Basque' },
  { code: 'hy', name: 'Armenian' },
];

/**
 * Source languages include the 'auto' (Detect Language) option.
 */
export const SOURCE_LANGUAGES = LANGUAGES;

/**
 * Target languages exclude 'auto' — you must pick a real language to translate into.
 */
export const TARGET_LANGUAGES = LANGUAGES.filter((l) => l.code !== 'auto');

/**
 * Look up the human-readable name for a language code.
 * Returns the code itself if no match is found.
 */
export function getLanguageName(code: string): string {
  const lang = LANGUAGES.find((l) => l.code === code);
  return lang?.name || code;
}
