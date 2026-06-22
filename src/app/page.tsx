'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import Header from '@/components/Header';
import LanguageSelector from '@/components/LanguageSelector';
import HistoryPanel from '@/components/HistoryPanel';
import { useTranslationHistory } from '@/hooks/useTranslationHistory';
import { useTheme } from '@/hooks/useTheme';
import { useDebounce } from '@/hooks/useDebounce';
import { translateText } from '@/lib/translate';
import { SOURCE_LANGUAGES, TARGET_LANGUAGES, getLanguageName } from '@/lib/languages';
import { TranslationHistoryItem } from '@/types';

export default function TranslatorPage() {
  const { theme, toggleTheme, mounted } = useTheme();
  const { history, addToHistory, removeFromHistory, clearHistory } = useTranslationHistory();

  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [isTranslating, setIsTranslating] = useState(false);
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedSource, setCopiedSource] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [charCount, setCharCount] = useState(0);

  const sourceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const debouncedText = useDebounce(sourceText, 600);

  // Auto-translate on debounced text change
  useEffect(() => {
    if (!debouncedText.trim()) {
      setTranslatedText('');
      setDetectedLang(null);
      return;
    }

    const doTranslate = async () => {
      setIsTranslating(true);
      try {
        const result = await translateText(debouncedText, sourceLang, targetLang);
        setTranslatedText(result.translatedText);
        if (result.detectedLanguage) {
          setDetectedLang(getLanguageName(result.detectedLanguage.language));
        }
      } catch (error) {
        console.error('Translation failed:', error);
        setTranslatedText('Translation failed. Please try again.');
      } finally {
        setIsTranslating(false);
      }
    };

    doTranslate();
  }, [debouncedText, sourceLang, targetLang]);

  // Update char count
  useEffect(() => {
    setCharCount(sourceText.length);
  }, [sourceText]);

  // Save to history when translation completes
  useEffect(() => {
    if (translatedText && sourceText.trim() && !isTranslating) {
      const sourceName = sourceLang === 'auto'
        ? (detectedLang || 'Auto')
        : getLanguageName(sourceLang);
      const targetName = getLanguageName(targetLang);

      // Debounce saving to history to avoid duplicates
      const timer = setTimeout(() => {
        addToHistory({
          sourceText: sourceText.trim(),
          translatedText,
          sourceLang,
          targetLang,
          sourceLangName: sourceName,
          targetLangName: targetName,
        });
      }, 500);

      return () => clearTimeout(timer);
    }
  // Only save when translatedText changes, not on every sourceText change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [translatedText]);

  const handleSwapLanguages = useCallback(() => {
    if (sourceLang === 'auto') return;

    const newSourceLang = targetLang;
    const newTargetLang = sourceLang;
    const newSourceText = translatedText;

    setSourceLang(newSourceLang);
    setTargetLang(newTargetLang);
    setSourceText(newSourceText);
    setTranslatedText('');
    setDetectedLang(null);
  }, [sourceLang, targetLang, translatedText]);

  const handleCopyTranslation = useCallback(async () => {
    if (!translatedText) return;
    try {
      await navigator.clipboard.writeText(translatedText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error('Failed to copy');
    }
  }, [translatedText]);

  const handleCopySource = useCallback(async () => {
    if (!sourceText) return;
    try {
      await navigator.clipboard.writeText(sourceText);
      setCopiedSource(true);
      setTimeout(() => setCopiedSource(false), 2000);
    } catch {
      console.error('Failed to copy');
    }
  }, [sourceText]);

  const handleClearSource = useCallback(() => {
    setSourceText('');
    setTranslatedText('');
    setDetectedLang(null);
    sourceTextareaRef.current?.focus();
  }, []);

  const handleHistorySelect = useCallback((item: TranslationHistoryItem) => {
    setSourceText(item.sourceText);
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setTranslatedText(item.translatedText);
    setHistoryOpen(false);
  }, []);

  return (
    <div className="min-h-screen relative">
      {/* Animated Background */}
      <div className="animated-bg" />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header theme={theme} onToggleTheme={toggleTheme} mounted={mounted} />

        {/* Main Translator Area */}
        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
          {/* Subtitle */}
          <div className="text-center mb-8 sm:mb-10 animate-in">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-800 dark:text-white mb-2">
              Translate Anything,{' '}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">
                Instantly
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
              Powered by AI for fast, accurate translations across 70+ languages
            </p>
          </div>

          {/* Translation Card */}
          <div className="glass-card rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-900/5 dark:shadow-black/20 overflow-hidden animate-in">
            {/* Language Selector Bar */}
            <div className="flex items-end gap-2 sm:gap-4 px-4 sm:px-6 pt-5 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex-1 min-w-0">
                <LanguageSelector
                  languages={SOURCE_LANGUAGES}
                  selectedLanguage={sourceLang}
                  onSelect={setSourceLang}
                  label="From"
                  detectedLanguage={detectedLang || undefined}
                />
              </div>

              {/* Swap Button */}
              <button
                onClick={handleSwapLanguages}
                disabled={sourceLang === 'auto'}
                className="flex-shrink-0 w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-violet-500/25 mb-0.5"
                aria-label="Swap languages"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
              </button>

              <div className="flex-1 min-w-0">
                <LanguageSelector
                  languages={TARGET_LANGUAGES}
                  selectedLanguage={targetLang}
                  onSelect={setTargetLang}
                  label="To"
                />
              </div>
            </div>

            {/* Translation Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 dark:divide-slate-800">
              {/* Source Panel */}
              <div className="relative p-4 sm:p-6">
                <textarea
                  ref={sourceTextareaRef}
                  value={sourceText}
                  onChange={(e) => setSourceText(e.target.value)}
                  placeholder="Type or paste text to translate..."
                  className="translation-textarea w-full bg-transparent text-base sm:text-lg text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 custom-scrollbar leading-relaxed"
                  maxLength={5000}
                  autoFocus
                />

                {/* Source Footer */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    {/* Copy Source */}
                    <button
                      onClick={handleCopySource}
                      disabled={!sourceText}
                      className="tooltip p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      data-tooltip={copiedSource ? 'Copied!' : 'Copy source'}
                    >
                      {copiedSource ? (
                        <svg className="w-4.5 h-4.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-4.5 h-4.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      )}
                    </button>

                    {/* Clear */}
                    {sourceText && (
                      <button
                        onClick={handleClearSource}
                        className="tooltip p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        data-tooltip="Clear text"
                      >
                        <svg className="w-4.5 h-4.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>

                  <span className={`text-xs font-medium transition-colors ${charCount > 4500 ? 'text-amber-500' : 'text-slate-400 dark:text-slate-500'}`}>
                    {charCount.toLocaleString()} / 5,000
                  </span>
                </div>
              </div>

              {/* Target Panel */}
              <div className="relative p-4 sm:p-6 bg-slate-50/50 dark:bg-slate-800/30">
                {/* Loading State */}
                {isTranslating && (
                  <div className="absolute inset-0 bg-white/60 dark:bg-slate-900/60 backdrop-blur-[2px] flex items-center justify-center z-10 rounded-b-2xl">
                    <div className="flex flex-col items-center gap-3">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-full border-2 border-violet-200 dark:border-violet-800" />
                        <div className="absolute inset-0 w-10 h-10 rounded-full border-2 border-transparent border-t-violet-500 animate-spin-slow" />
                      </div>
                      <span className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                        Translating
                        <span className="loading-dots ml-1">
                          <span></span>
                          <span></span>
                          <span></span>
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                {/* Translated Text */}
                <div className="translation-textarea w-full text-base sm:text-lg text-slate-800 dark:text-slate-100 custom-scrollbar leading-relaxed overflow-y-auto whitespace-pre-wrap">
                  {translatedText || (
                    <span className="text-slate-400 dark:text-slate-500">
                      Translation will appear here...
                    </span>
                  )}
                </div>

                {/* Target Footer */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    {/* Copy Translation */}
                    <button
                      onClick={handleCopyTranslation}
                      disabled={!translatedText}
                      className="tooltip p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                      data-tooltip={copied ? 'Copied!' : 'Copy translation'}
                    >
                      {copied ? (
                        <svg className="w-4.5 h-4.5 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        <svg className="w-4.5 h-4.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      )}
                    </button>
                  </div>

                  {detectedLang && sourceLang === 'auto' && (
                    <span className="text-xs text-slate-400 dark:text-slate-500 font-medium flex items-center gap-1">
                      <svg className="w-3.5 h-3.5 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Detected: {detectedLang}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Actions Bar */}
          <div className="flex items-center justify-between mt-6 animate-in">
            <div className="flex items-center gap-3">
              {/* Quick Language Chips */}
              <div className="hidden sm:flex items-center gap-2">
                <span className="text-xs text-slate-400 dark:text-slate-500 font-medium mr-1">Quick:</span>
                {[
                  { code: 'en', name: 'English' },
                  { code: 'es', name: 'Spanish' },
                  { code: 'fr', name: 'French' },
                  { code: 'de', name: 'German' },
                  { code: 'ja', name: 'Japanese' },
                ].map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => setTargetLang(lang.code)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-200 ${
                      targetLang === lang.code
                        ? 'bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 ring-1 ring-violet-200 dark:ring-violet-700'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {lang.name}
                  </button>
                ))}
              </div>
            </div>

            {/* History Button */}
            <button
              onClick={() => setHistoryOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-violet-400 dark:hover:border-violet-500 transition-all duration-200 shadow-sm hover:shadow-md group"
            >
              <svg className="w-4 h-4 text-slate-400 group-hover:text-violet-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-300 group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors">
                History
              </span>
              {history.length > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400 font-bold min-w-[20px] text-center">
                  {history.length}
                </span>
              )}
            </button>
          </div>
        </main>

        {/* Footer */}
        <footer className="relative z-10 py-6 border-t border-slate-200/60 dark:border-slate-800/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              &copy; {new Date().getFullYear()} Lex AI Translator. Powered by LibreTranslate.
            </p>
            <div className="flex items-center gap-4">
              <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                API Online
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* History Panel */}
      <HistoryPanel
        history={history}
        onSelect={handleHistorySelect}
        onRemove={removeFromHistory}
        onClear={clearHistory}
        isOpen={historyOpen}
        onClose={() => setHistoryOpen(false)}
      />
    </div>
  );
}
