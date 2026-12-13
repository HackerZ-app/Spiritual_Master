import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

export type CircleMode = 'fixed' | 'draggable';

export interface FloatingPosition {
  x: number;
  y: number;
}

const CIRCLE_MODE_STORAGE_KEY = '@japa/circle_mode_v1';
const FLOATING_POS_STORAGE_KEY = '@japa/circle_floating_pos_v1';

function isValidCircleMode(val: unknown): val is CircleMode {
  return val === 'fixed' || val === 'draggable';
}

function parseFloatingPosition(raw: string | null): FloatingPosition | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      'x' in parsed &&
      'y' in parsed &&
      typeof (parsed as { x: unknown }).x === 'number' &&
      typeof (parsed as { y: unknown }).y === 'number' &&
      Number.isFinite((parsed as { x: number }).x) &&
      Number.isFinite((parsed as { y: number }).y)
    ) {
      return {
        x: Math.round((parsed as { x: number }).x),
        y: Math.round((parsed as { y: number }).y),
      };
    }
  } catch {
    // Ignore malformed persisted position and fall back to default.
  }
  return null;
}

interface AppSettingsContextValue {
  isLoaded: boolean;
  circleMode: CircleMode;
  floatingPos: FloatingPosition | null;
  setCircleMode: (mode: CircleMode) => void;
  toggleCircleMode: () => void;
  setFloatingPos: (pos: FloatingPosition) => void;
  resetFloatingPos: () => void;
}

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null);

// Module-level fallback store so Fast Refresh before RootLayout remounts never crashes.
let fallbackCircleMode: CircleMode = 'fixed';
let fallbackFloatingPos: FloatingPosition | null = null;
const fallbackModeListeners = new Set<(mode: CircleMode) => void>();
const fallbackPosListeners = new Set<(pos: FloatingPosition | null) => void>();

function notifyFallbackMode(mode: CircleMode) {
  fallbackCircleMode = mode;
  fallbackModeListeners.forEach((listener) => listener(mode));
}

function notifyFallbackPos(pos: FloatingPosition | null) {
  fallbackFloatingPos = pos;
  fallbackPosListeners.forEach((listener) => listener(pos));
}

export function AppSettingsProvider({ children }: { children: React.ReactNode }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [circleMode, setCircleModeState] = useState<CircleMode>(fallbackCircleMode);
  const [floatingPos, setFloatingPosState] = useState<FloatingPosition | null>(
    fallbackFloatingPos
  );
  const circleModeRef = useRef<CircleMode>(fallbackCircleMode);

  useEffect(() => {
    let active = true;

    Promise.all([
      AsyncStorage.getItem(CIRCLE_MODE_STORAGE_KEY),
      AsyncStorage.getItem(FLOATING_POS_STORAGE_KEY),
    ])
      .then(([storedMode, storedPos]) => {
        if (!active) return;

        if (isValidCircleMode(storedMode)) {
          circleModeRef.current = storedMode;
          setCircleModeState(storedMode);
          notifyFallbackMode(storedMode);
        }

        const parsedPos = parseFloatingPosition(storedPos);
        if (parsedPos) {
          setFloatingPosState(parsedPos);
          notifyFallbackPos(parsedPos);
        }
      })
      .catch((error) => {
        console.warn('Failed to load app settings:', error);
      })
      .finally(() => {
        if (active) {
          setIsLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const setCircleMode = useCallback((mode: CircleMode) => {
    circleModeRef.current = mode;
    setCircleModeState(mode);
    notifyFallbackMode(mode);
    AsyncStorage.setItem(CIRCLE_MODE_STORAGE_KEY, mode).catch((error) => {
      console.warn('Failed to save circle mode:', error);
    });
  }, []);

  const toggleCircleMode = useCallback(() => {
    const nextMode: CircleMode =
      circleModeRef.current === 'fixed' ? 'draggable' : 'fixed';
    setCircleMode(nextMode);
  }, [setCircleMode]);

  const setFloatingPos = useCallback((pos: FloatingPosition) => {
    const rounded: FloatingPosition = {
      x: Math.round(pos.x),
      y: Math.round(pos.y),
    };
    setFloatingPosState(rounded);
    notifyFallbackPos(rounded);
    AsyncStorage.setItem(FLOATING_POS_STORAGE_KEY, JSON.stringify(rounded)).catch(
      (error) => {
        console.warn('Failed to save floating circle position:', error);
      }
    );
  }, []);

  const resetFloatingPos = useCallback(() => {
    setFloatingPosState(null);
    notifyFallbackPos(null);
    AsyncStorage.removeItem(FLOATING_POS_STORAGE_KEY).catch((error) => {
      console.warn('Failed to reset floating circle position:', error);
    });
  }, []);

  return (
    <AppSettingsContext.Provider
      value={{
        isLoaded,
        circleMode,
        floatingPos,
        setCircleMode,
        toggleCircleMode,
        setFloatingPos,
        resetFloatingPos,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  );
}

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext);
  const [localMode, setLocalMode] = useState<CircleMode>(fallbackCircleMode);
  const [localPos, setLocalPos] = useState<FloatingPosition | null>(
    fallbackFloatingPos
  );

  useEffect(() => {
    if (ctx) return;
    fallbackModeListeners.add(setLocalMode);
    fallbackPosListeners.add(setLocalPos);
    return () => {
      fallbackModeListeners.delete(setLocalMode);
      fallbackPosListeners.delete(setLocalPos);
    };
  }, [ctx]);

  const fallbackSetMode = useCallback((mode: CircleMode) => {
    notifyFallbackMode(mode);
    AsyncStorage.setItem(CIRCLE_MODE_STORAGE_KEY, mode).catch(() => {});
  }, []);

  const fallbackToggleMode = useCallback(() => {
    fallbackSetMode(fallbackCircleMode === 'fixed' ? 'draggable' : 'fixed');
  }, [fallbackSetMode]);

  const fallbackSetPos = useCallback((pos: FloatingPosition) => {
    const rounded = { x: Math.round(pos.x), y: Math.round(pos.y) };
    notifyFallbackPos(rounded);
    AsyncStorage.setItem(FLOATING_POS_STORAGE_KEY, JSON.stringify(rounded)).catch(
      () => {}
    );
  }, []);

  const fallbackResetPos = useCallback(() => {
    notifyFallbackPos(null);
    AsyncStorage.removeItem(FLOATING_POS_STORAGE_KEY).catch(() => {});
  }, []);

  if (ctx) {
    return ctx;
  }

  return {
    isLoaded: true,
    circleMode: localMode,
    floatingPos: localPos,
    setCircleMode: fallbackSetMode,
    toggleCircleMode: fallbackToggleMode,
    setFloatingPos: fallbackSetPos,
    resetFloatingPos: fallbackResetPos,
  };
}

