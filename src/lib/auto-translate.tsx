import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { translateTexts } from "@/lib/translate.functions";
import { useSitePreferences, type Language } from "@/lib/site-preferences";

type AutoTranslateValue = {
  tr: (text: string | null | undefined) => string;
};

const AutoTranslateContext = createContext<AutoTranslateValue>({ tr: (text) => text ?? "" });

const storageKey = (lang: Language) => `safe-service-tr-${lang}`;
const MAX_LENGTH = 1200;

function loadCache(lang: Language): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(storageKey(lang));
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

function saveCache(lang: Language, cache: Record<string, string>) {
  try {
    window.localStorage.setItem(storageKey(lang), JSON.stringify(cache));
  } catch {
    /* ignore quota errors */
  }
}

/** Text that carries no translatable words (numbers, urls, pure latin codes). */
function skip(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > MAX_LENGTH) return true;
  if (!/\p{Letter}/u.test(trimmed)) return true;
  return false;
}

export function AutoTranslateProvider({ children }: { children: ReactNode }) {
  const { language } = useSitePreferences();
  const [cache, setCache] = useState<Record<string, string>>({});
  const pending = useRef<Set<string>>(new Set());
  const requested = useRef<Set<string>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const langRef = useRef<Language>(language);

  useEffect(() => {
    langRef.current = language;
    pending.current = new Set();
    requested.current = new Set();
    setCache(loadCache(language));
  }, [language]);

  const flush = useCallback(() => {
    const lang = langRef.current;
    const batch = Array.from(pending.current).slice(0, 80);
    if (batch.length === 0) return;
    batch.forEach((text) => pending.current.delete(text));

    void translateTexts({ data: { texts: batch, lang } })
      .then((result) => {
        if (langRef.current !== lang || !result || Object.keys(result).length === 0) return;
        setCache((prev) => {
          const next = { ...prev, ...result };
          saveCache(lang, next);
          return next;
        });
      })
      .catch(() => {
        /* keep original text on failure */
      });

    if (pending.current.size > 0) {
      timer.current = setTimeout(flush, 400);
    }
  }, []);

  const schedule = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, 250);
  }, [flush]);

  const tr = useCallback(
    (text: string | null | undefined): string => {
      const value = text ?? "";
      if (!value || skip(value)) return value;
      const key = value.trim();
      const hit = cache[key];
      if (hit) return value.replace(key, hit);
      if (typeof window !== "undefined" && !requested.current.has(key)) {
        requested.current.add(key);
        pending.current.add(key);
        schedule();
      }
      return value;
    },
    [cache, schedule],
  );

  const value = useMemo<AutoTranslateValue>(() => ({ tr }), [tr]);

  return <AutoTranslateContext.Provider value={value}>{children}</AutoTranslateContext.Provider>;
}

export function useAutoTranslate() {
  return useContext(AutoTranslateContext);
}
