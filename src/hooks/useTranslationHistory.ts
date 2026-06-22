'use client';

import { useState, useEffect, useCallback } from 'react';
import { TranslationHistoryItem } from '@/types';

const STORAGE_KEY = 'lex-translation-history';
const MAX_HISTORY_ITEMS = 50;

export function useTranslationHistory() {
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setHistory(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load translation history:', error);
    }
    setIsLoaded(true);
  }, []);

  const saveHistory = useCallback((items: TranslationHistoryItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (error) {
      console.error('Failed to save translation history:', error);
    }
  }, []);

  const addToHistory = useCallback(
    (item: Omit<TranslationHistoryItem, 'id' | 'timestamp'>) => {
      const generateUUID = () => {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
          return crypto.randomUUID();
        }
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      };

      const newItem: TranslationHistoryItem = {
        ...item,
        id: generateUUID(),
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        const updated = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
        saveHistory(updated);
        return updated;
      });
    },
    [saveHistory]
  );

  const removeFromHistory = useCallback(
    (id: string) => {
      setHistory((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        saveHistory(updated);
        return updated;
      });
    },
    [saveHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, [saveHistory]);

  return {
    history,
    isLoaded,
    addToHistory,
    removeFromHistory,
    clearHistory,
  };
}
