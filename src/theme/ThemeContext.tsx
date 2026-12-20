import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

import { AppTheme, THEMES, ThemeId, ThemePalette } from '@/theme/tokens';

const THEME_STORAGE_KEY = '@japa/theme_v1';

interface ThemeContextValue {
  themeId: ThemeId;
  theme: AppTheme;
  colors: ThemePalette;
  setThemeId: (id: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidThemeId(val: unknown): val is ThemeId {
  return (
    val === 'sandalwood' ||
    val === 'vrindavan' ||
    val === 'ekadashi' ||
    val === 'tulsi-sky' ||
    val === 'tulsi_mala_3d'
  );
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>('sandalwood');

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((stored) => {
        if (active && isValidThemeId(stored)) {
          setThemeIdState(stored);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const setThemeId = useCallback((nextId: ThemeId) => {
    setThemeIdState(nextId);
    AsyncStorage.setItem(THEME_STORAGE_KEY, nextId).catch((error) => {
      console.warn('Failed to save theme:', error);
    });
  }, []);

  const theme = THEMES[themeId];

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        colors: theme.colors,
        setThemeId,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
