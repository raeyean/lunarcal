import { useCallback, useEffect, useRef, useState } from 'react';
import { scanChunk, type AuspiciousResult } from '../utils/auspiciousScan';
import { getZodiac, setZodiac as storeZodiac } from '../utils/zodiacStorage';

const CHUNK_DAYS = 30;

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * State of the 擇吉 search. App owns it, so the results are still there when the
 * user opens one and comes back to the tab.
 */
export function useAuspiciousSearch() {
  const [activity, setActivity] = useState<string | null>(null);
  const [zodiac, setZodiacState] = useState<string | null>(null);
  const [range, setRange] = useState(90);
  const [results, setResults] = useState<AuspiciousResult[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextStartDate = useRef<Date>(new Date());

  useEffect(() => {
    getZodiac().then(saved => {
      if (saved) setZodiacState(saved);
    });
  }, []);

  const setZodiac = useCallback((animal: string) => {
    setZodiacState(animal);
    storeZodiac(animal);
  }, []);

  const scan = useCallback((from: Date, append: boolean, failure: string) => {
    if (!activity) return;
    const maxDate = startOfToday();
    maxDate.setDate(maxDate.getDate() + range);
    setLoading(true);

    // Use setTimeout to let the UI update before scanning
    setTimeout(() => {
      try {
        const chunk = scanChunk(activity, zodiac, from, CHUNK_DAYS, maxDate);
        setResults(prev => (append ? [...prev, ...chunk.results] : chunk.results));
        setHasMore(chunk.hasMore);
        nextStartDate.current = chunk.nextStartDate;
      } catch {
        setError(failure);
        if (!append) setResults([]);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    }, 50);
  }, [activity, zodiac, range]);

  const search = useCallback(() => {
    if (!activity) return;
    setSearched(true);
    setError(null);
    scan(startOfToday(), false, '搜索失敗，請稍後再試');
  }, [activity, scan]);

  const loadMore = useCallback(() => {
    if (loading || !hasMore) return;
    scan(nextStartDate.current, true, '載入失敗，請稍後再試');
  }, [loading, hasMore, scan]);

  /** Back to the form, keeping the chosen Activity, zodiac and range. */
  const edit = useCallback(() => {
    setSearched(false);
    setResults([]);
    setHasMore(false);
    setError(null);
  }, []);

  return {
    activity, setActivity,
    zodiac, setZodiac,
    range, setRange,
    results, hasMore, loading, searched, error,
    search, loadMore, edit,
  };
}

export type AuspiciousSearch = ReturnType<typeof useAuspiciousSearch>;
