import { useCallback, useEffect, useState } from 'react';
import { findDays, type AuspiciousResult } from '../utils/auspiciousScan';
import { getZodiac, setZodiac as storeZodiac } from '../utils/zodiacStorage';

/** 黃道 days only, or every day whose 宜 has the Activity. */
export type ResultFilter = 'huangdao' | 'all';

/**
 * State of the 擇吉 search. App owns it, so the results are still there when the
 * user opens one and comes back to the tab.
 */
export function useAuspiciousSearch() {
  const [activity, setActivity] = useState<string | null>(null);
  const [zodiac, setZodiacState] = useState<string | null>(null);
  const [range, setRange] = useState(90);
  const [results, setResults] = useState<AuspiciousResult[]>([]);
  const [filter, setFilter] = useState<ResultFilter>('huangdao');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getZodiac().then(saved => {
      if (saved) setZodiacState(saved);
    });
  }, []);

  const setZodiac = useCallback((animal: string) => {
    setZodiacState(animal);
    storeZodiac(animal);
  }, []);

  const search = useCallback(() => {
    if (!activity) return;
    setSearched(true);
    setError(null);
    setFilter('huangdao');
    setLoading(true);

    // Use setTimeout to let the UI update before scanning
    setTimeout(() => {
      try {
        setResults(findDays(activity, zodiac, new Date(), range));
      } catch {
        setError('搜索失敗，請稍後再試');
      } finally {
        setLoading(false);
      }
    }, 50);
  }, [activity, zodiac, range]);

  /** Back to the form, keeping the chosen Activity, zodiac and range. */
  const edit = useCallback(() => {
    setSearched(false);
    setResults([]);
    setError(null);
  }, []);

  return {
    activity, setActivity,
    zodiac, setZodiac,
    range, setRange,
    results, filter, setFilter,
    loading, searched, error,
    search, edit,
  };
}

export type AuspiciousSearch = ReturnType<typeof useAuspiciousSearch>;
