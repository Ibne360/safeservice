import { useEffect, useState } from "react";

const KEY = "safe-service-recent";
const LIMIT = 6;

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useRecentViews(): string[] {
  const [slugs, setSlugs] = useState<string[]>([]);
  useEffect(() => setSlugs(read()), []);
  return slugs;
}

export function useTrackView(slug: string | undefined) {
  useEffect(() => {
    if (!slug) return;
    const next = [slug, ...read().filter((s) => s !== slug)].slice(0, LIMIT);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, [slug]);
}
