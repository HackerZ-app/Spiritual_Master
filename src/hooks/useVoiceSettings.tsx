import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const VOICE_MUTED_STORAGE_KEY = '@japa/voice_muted_v1';

interface VoiceSettingsContextValue {
  isVoiceMuted: boolean;
  isVoiceMutedRef: React.RefObject<boolean>;
  setVoiceMuted: (muted: boolean) => void;
  toggleVoiceMuted: () => void;
}

const VoiceSettingsContext = createContext<VoiceSettingsContextValue | null>(null);

// Module-level fallback store so Fast Refresh before RootLayout remounts never crashes.
let fallbackMuted = false;
const fallbackRef: React.RefObject<boolean> = { current: false };
const fallbackListeners = new Set<(muted: boolean) => void>();

function notifyFallback(muted: boolean) {
  fallbackMuted = muted;
  fallbackRef.current = muted;
  fallbackListeners.forEach((listener) => listener(muted));
}

export function VoiceSettingsProvider({ children }: { children: React.ReactNode }) {
  const [isVoiceMuted, setIsVoiceMuted] = useState(fallbackMuted);
  const isVoiceMutedRef = useRef(fallbackMuted);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(VOICE_MUTED_STORAGE_KEY)
      .then((stored) => {
        if (!active || stored === null) return;
        const muted = stored === 'true';
        isVoiceMutedRef.current = muted;
        setIsVoiceMuted(muted);
        notifyFallback(muted);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const setVoiceMuted = useCallback((muted: boolean) => {
    isVoiceMutedRef.current = muted;
    setIsVoiceMuted(muted);
    notifyFallback(muted);
    AsyncStorage.setItem(VOICE_MUTED_STORAGE_KEY, String(muted)).catch((error) => {
      console.warn('Failed to persist voice mute setting:', error);
    });
  }, []);

  const toggleVoiceMuted = useCallback(() => {
    setVoiceMuted(!isVoiceMutedRef.current);
  }, [setVoiceMuted]);

  return (
    <VoiceSettingsContext.Provider
      value={{
        isVoiceMuted,
        isVoiceMutedRef,
        setVoiceMuted,
        toggleVoiceMuted,
      }}
    >
      {children}
    </VoiceSettingsContext.Provider>
  );
}

export function useVoiceSettings(): VoiceSettingsContextValue {
  const ctx = useContext(VoiceSettingsContext);
  const [localMuted, setLocalMuted] = useState(fallbackMuted);

  useEffect(() => {
    if (ctx) return;
    fallbackListeners.add(setLocalMuted);
    AsyncStorage.getItem(VOICE_MUTED_STORAGE_KEY)
      .then((stored) => {
        if (stored !== null) {
          notifyFallback(stored === 'true');
        }
      })
      .catch(() => {});
    return () => {
      fallbackListeners.delete(setLocalMuted);
    };
  }, [ctx]);

  const fallbackSetMuted = useCallback((muted: boolean) => {
    notifyFallback(muted);
    AsyncStorage.setItem(VOICE_MUTED_STORAGE_KEY, String(muted)).catch(() => {});
  }, []);

  const fallbackToggle = useCallback(() => {
    fallbackSetMuted(!fallbackRef.current);
  }, [fallbackSetMuted]);

  if (ctx) {
    return ctx;
  }

  return {
    isVoiceMuted: localMuted,
    isVoiceMutedRef: fallbackRef,
    setVoiceMuted: fallbackSetMuted,
    toggleVoiceMuted: fallbackToggle,
  };
}
