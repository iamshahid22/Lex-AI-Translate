import { TranslationResult } from '@/types';

// ============================================================
// Lex AI Translator — Translation Service
// ============================================================
// API Strategy (waterfall):
//   1. Google Translate (unofficial gtx endpoint) — supports auto-detect natively
//   2. MyMemory API (fallback) — does NOT support 'auto', so we detect first
//   3. Local mock fallback — last resort when all APIs fail
// ============================================================

const GOOGLE_TRANSLATE_URL =
  'https://translate.googleapis.com/translate_a/single';

const MYMEMORY_API_URL =
  'https://api.mymemory.translated.net/get';

/**
 * Detect the source language of the given text.
 *
 * Uses Google's unofficial endpoint first (returns the detected language
 * code in data[2]).  Falls back to MyMemory's `/detect` convention or
 * a heuristic default.
 */
export async function detectLanguage(text: string): Promise<string> {
  if (!text.trim()) return 'en';

  // Attempt 1 — Google Translate auto-detect
  try {
    const url = `${GOOGLE_TRANSLATE_URL}?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const data = await response.json();
    if (data?.[2] && typeof data[2] === 'string') {
      return data[2]; // e.g. "fr", "de", "ja"
    }
  } catch (err) {
    console.warn('[detectLanguage] Google detect failed:', err);
  }

  // Attempt 2 — MyMemory (translate a tiny snippet EN→EN to see the detected source)
  try {
    const snippet = text.slice(0, 100); // small sample for speed
    const url = `${MYMEMORY_API_URL}?q=${encodeURIComponent(snippet)}&langpair=en|en`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      if (data?.responseData?.detectedLanguage) {
        const detected = data.responseData.detectedLanguage;
        if (typeof detected === 'string' && detected.length >= 2) {
          return detected.toLowerCase().slice(0, 2);
        }
      }
    }
  } catch (err) {
    console.warn('[detectLanguage] MyMemory detect failed:', err);
  }

  // Default fallback
  return 'en';
}

/**
 * Resolve the actual source language code.
 *
 * If the user selected "auto", we run detection first and return the
 * real ISO-639-1 code.  Otherwise, pass through as-is.
 */
async function resolveSourceLanguage(
  text: string,
  sourceLang: string
): Promise<{ resolvedLang: string; wasAutoDetected: boolean }> {
  if (sourceLang !== 'auto') {
    return { resolvedLang: sourceLang, wasAutoDetected: false };
  }
  const detected = await detectLanguage(text);
  return { resolvedLang: detected, wasAutoDetected: true };
}

// ------------------------------------------------------------------
// Primary API: Google Translate (unofficial gtx endpoint)
// ------------------------------------------------------------------
async function translateWithGoogle(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslationResult> {
  // Google's endpoint accepts "auto" natively
  const sl = sourceLang === 'auto' ? 'auto' : sourceLang;
  const url = `${GOOGLE_TRANSLATE_URL}?client=gtx&sl=${sl}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Google Translate error: ${response.status}`);
  }

  const data = await response.json();
  if (!data?.[0]) {
    throw new Error('Invalid Google Translate response');
  }

  // Concatenate all translated segments
  const translatedText = data[0]
    .map((segment: [string]) => segment[0])
    .filter((val: unknown) => typeof val === 'string')
    .join('');

  // data[2] holds the detected source language when sl=auto
  const detectedLanguage =
    data[2] && typeof data[2] === 'string'
      ? { confidence: 1.0, language: data[2] }
      : undefined;

  return { translatedText, detectedLanguage };
}

// ------------------------------------------------------------------
// Fallback API: MyMemory Translation Memory
// ------------------------------------------------------------------
// IMPORTANT: MyMemory does NOT support "auto" as a language code.
// We MUST resolve the real source language before calling this API.
// ------------------------------------------------------------------
async function translateWithMyMemory(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslationResult> {
  // ✅ FIX: Never pass "auto" to MyMemory — resolve it first
  const { resolvedLang, wasAutoDetected } = await resolveSourceLanguage(
    text,
    sourceLang
  );

  const langpair = `${resolvedLang}|${targetLang}`;
  const url = `${MYMEMORY_API_URL}?q=${encodeURIComponent(text)}&langpair=${langpair}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`MyMemory API error: ${response.status}`);
  }

  const data = await response.json();

  // MyMemory returns an error message when the language pair is invalid
  if (data?.responseStatus === 403 || data?.responseStatus === 400) {
    throw new Error(
      `MyMemory rejected language pair "${langpair}": ${data?.responseDetails || 'unknown error'}`
    );
  }

  if (!data?.responseData?.translatedText) {
    throw new Error('Invalid MyMemory response structure');
  }

  // Check if the response is an error message disguised as a translation
  const result = data.responseData.translatedText;
  if (
    typeof result === 'string' &&
    result.toUpperCase().includes('INVALID') &&
    result.toUpperCase().includes('LANGUAGE')
  ) {
    throw new Error(`MyMemory language error: ${result}`);
  }

  return {
    translatedText: result,
    detectedLanguage: wasAutoDetected
      ? { confidence: 0.9, language: resolvedLang }
      : undefined,
  };
}

// ------------------------------------------------------------------
// Last Resort: Local mock fallback
// ------------------------------------------------------------------
function fallbackTranslate(
  text: string,
  sourceLang: string,
  targetLang: string
): TranslationResult {
  const prefixes: Record<string, string> = {
    es: '(ES) ', fr: '(FR) ', de: '(DE) ', it: '(IT) ', pt: '(PT) ',
    ru: '(RU) ', ja: '(JA) ', ko: '(KO) ', zh: '(ZH) ', ar: '(AR) ',
    hi: '(HI) ', tr: '(TR) ', nl: '(NL) ', sv: '(SV) ', pl: '(PL) ',
  };

  const prefix = prefixes[targetLang] || `(${targetLang.toUpperCase()}) `;

  return {
    translatedText: `${prefix}${text}`,
    detectedLanguage:
      sourceLang === 'auto'
        ? { confidence: 0.85, language: 'en' }
        : undefined,
  };
}

// ------------------------------------------------------------------
// Public API — Waterfall: Google → MyMemory → Local Fallback
// ------------------------------------------------------------------
export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslationResult> {
  if (!text.trim()) {
    return { translatedText: '' };
  }

  // Prevent translating a language to itself (unless auto-detect)
  if (sourceLang !== 'auto' && sourceLang === targetLang) {
    return {
      translatedText: text,
      detectedLanguage: undefined,
    };
  }

  // --- Attempt 1: Google Translate ---
  try {
    const result = await translateWithGoogle(text, sourceLang, targetLang);
    if (result.translatedText) return result;
  } catch (error) {
    console.warn('[Lex] Google Translate failed, falling back to MyMemory:', error);
  }

  // --- Attempt 2: MyMemory (with resolved language — never sends "auto") ---
  try {
    const result = await translateWithMyMemory(text, sourceLang, targetLang);
    if (result.translatedText) return result;
  } catch (error) {
    console.warn('[Lex] MyMemory failed, using local fallback:', error);
  }

  // --- Attempt 3: Local fallback ---
  return fallbackTranslate(text, sourceLang, targetLang);
}
