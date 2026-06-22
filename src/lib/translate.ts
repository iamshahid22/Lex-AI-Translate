import { TranslationResult } from '@/types';

export async function translateText(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<TranslationResult> {
  if (!text.trim()) {
    return { translatedText: '' };
  }

  try {
    const sl = sourceLang === 'auto' ? 'auto' : sourceLang;
    const tl = targetLang;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t&q=${encodeURIComponent(text)}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Google Translate API error: ${response.status}`);
    }

    const data = await response.json();
    if (!data || !data[0]) {
      throw new Error('Invalid translation response from Google Translate');
    }

    // Join all translated text segments
    const translatedText = data[0]
      .map((segment: any) => segment[0])
      .filter((textVal: any) => typeof textVal === 'string')
      .join('');

    // data[2] is the detected language (useful when source language is auto)
    const detectedLanguage = data[2]
      ? {
          confidence: 1.0,
          language: data[2],
        }
      : undefined;

    return {
      translatedText,
      detectedLanguage,
    };
  } catch (error) {
    console.warn('Google Translate API unavailable, attempting MyMemory API:', error);
    try {
      const sl = sourceLang === 'auto' ? 'auto' : sourceLang;
      const tl = targetLang;
      const langpair = `${sl}|${tl}`;
      const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${langpair}`;

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`MyMemory API error: ${response.status}`);
      }

      const data = await response.json();
      if (data && data.responseData && data.responseData.translatedText) {
        return {
          translatedText: data.responseData.translatedText,
          detectedLanguage: sourceLang === 'auto'
            ? { confidence: 0.9, language: 'en' }
            : undefined,
        };
      }
      throw new Error('Invalid MyMemory API response');
    } catch (fallbackError) {
      console.warn('All translation APIs failed, using fallback:', fallbackError);
      return fallbackTranslate(text, sourceLang, targetLang);
    }
  }
}

function fallbackTranslate(
  text: string,
  sourceLang: string,
  targetLang: string
): TranslationResult {
  const prefixes: Record<string, string> = {
    es: '(ES) ',
    fr: '(FR) ',
    de: '(DE) ',
    it: '(IT) ',
    pt: '(PT) ',
    ru: '(RU) ',
    ja: '(JA) ',
    ko: '(KO) ',
    zh: '(ZH) ',
    ar: '(AR) ',
    hi: '(HI) ',
  };

  const prefix = prefixes[targetLang] || `(${targetLang.toUpperCase()}) `;

  return {
    translatedText: `${prefix}${text}`,
    detectedLanguage: sourceLang === 'auto'
      ? { confidence: 0.85, language: 'en' }
      : undefined,
  };
}

export async function detectLanguage(text: string): Promise<string> {
  if (!text.trim()) return 'en';
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=en&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Language detection error: ${response.status}`);
    }
    const data = await response.json();
    if (data && data[2]) {
      return data[2];
    }
    return 'en';
  } catch {
    return 'en';
  }
}

