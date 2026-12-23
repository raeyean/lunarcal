import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { paletteFor, type Style, type ThemeColors } from '../constants/colors';

type ThemeMode = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'lunarcal_theme_mode';
const STYLE_STORAGE_KEY = 'lunarcal_style';

interface ThemeContextValue {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  /** 風格. Colours follow it by themselves; only 日 and 月 also change layout. */
  style: Style;
  setStyle: (style: Style) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [style, setStyleState] = useState<Style>('tongshu');
  // Nothing is drawn until the saved choices are read, so the app never shows the wrong look first.
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet([THEME_STORAGE_KEY, STYLE_STORAGE_KEY])
      .then(([[, savedMode], [, savedStyle]]) => {
        if (savedMode === 'light' || savedMode === 'dark') setModeState(savedMode);
        if (savedStyle === 'simple') setStyleState(savedStyle);
      })
      .catch(err => console.warn('Failed to load theme preference:', err))
      .finally(() => setLoaded(true));
  }, []);

  const setMode = useCallback((newMode: ThemeMode) => {
    setModeState(newMode);
    AsyncStorage.setItem(THEME_STORAGE_KEY, newMode).catch(err =>
      console.warn('Failed to save theme preference:', err),
    );
  }, []);

  const setStyle = useCallback((newStyle: Style) => {
    setStyleState(newStyle);
    AsyncStorage.setItem(STYLE_STORAGE_KEY, newStyle).catch(err =>
      console.warn('Failed to save style preference:', err),
    );
  }, []);

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';
  const colors = paletteFor(style, isDark);

  const toggleTheme = useCallback(() => {
    setMode(isDark ? 'light' : 'dark');
  }, [isDark, setMode]);

  const value = useMemo(
    () => ({ colors, mode, isDark, setMode, toggleTheme, style, setStyle }),
    [colors, mode, isDark, setMode, toggleTheme, style, setStyle],
  );

  if (!loaded) return null;
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
