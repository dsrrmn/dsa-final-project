import { useEffect, useState } from 'react';
import { apiFetch } from './api';

/** One scraped advisory from GET /api/news (PHIVOLCS / PAGASA, refreshed by the backend scraper). */
export interface NewsAdvisory {
  id: string;
  source: string;
  /** e.g. WEATHER, VOLCANO, ADVISORY. */
  category: string;
  title: string;
  summary: string | null;
  url: string;
  publishedAt: string;
}

const fetchNews = () => apiFetch<NewsAdvisory[]>('/news', { method: 'GET' });

let cached: Promise<NewsAdvisory[]> | null = null;

/** The scraped news, fetched once per page load and shared by every carousel. Rejects if the backend is down. */
export function loadNews(): Promise<NewsAdvisory[]> {
  cached ??= fetchNews().catch((error: unknown) => {
    cached = null; // let the next carousel try again
    throw error;
  });
  return cached;
}

/**
 * Scraped news mapped into a carousel's own slide shape. Returns `fallback` until the news arrives,
 * and keeps it if the backend is unreachable or has nothing yet.
 */
export function useNewsSlides<T>(toSlide: (item: NewsAdvisory) => T, fallback: readonly T[]): readonly T[] {
  const [items, setItems] = useState<NewsAdvisory[] | null>(null);
  useEffect(() => {
    let live = true;
    loadNews()
      .then((next) => live && setItems(next))
      .catch(() => {
        // Backend down: keep the fallback slides.
      });
    return () => {
      live = false;
    };
  }, []);
  return items && items.length > 0 ? items.map(toSlide) : fallback;
}
