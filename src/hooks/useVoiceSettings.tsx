import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import { CompletionVoice } from '@/utils/speech';

const VOICE_MUTED_STORAGE_KEY = '@japa/voice_muted_v1';
const COMPLETION_VOICE_STORAGE_KEY = '@japa/completion_voice_v1';

function isValidCompletionVoice(val: unknown): val is CompletionVoice {
  return val === 'haribol' || val === 'gauranga';
}

interface VoiceSettingsContextValue {
  isVoiceMuted: boolean;
  isVoiceMutedRef: React.RefObject<boolean>;
  setVoiceMuted: (muted: boolean) => void;
  toggleVoiceMuted: () => void;
  completionVoice: CompletionVoice;
  completionVoiceRef: React.RefObject<CompletionVoice>;
  setCompletionVoice: (voice: CompletionVoice) => void;
}

const VoiceSettingsContext = createContext<VoiceSettingsContextValue | null>(null);

// Module-level fallback store so Fast Refresh before RootLayout remounts never crashes.
let fallbackMuted = false;
const fallbackMutedRef: React.RefObject<boolean> = { current: false };
const fallbackMutedListeners = new Set<(muted: boolean) => void>();

let fallbackVoice: CompletionVoice = 'haribol';
const fallbackVoiceRef: React.RefObject<CompletionVoice> = { current: 'haribol' };
const fallbackVoiceListeners = new Set<(voice: CompletionVoice) => void>();

function notifyFallbackMuted(muted: boolean) {
  fallbackMuted = muted;
  fallbackMutedRef.current = muted;
  fallbackMutedListeners.forEach((listener) => listener(muted));
}

function notifyFallbackVoice(voice: CompletionVoice) {
  fallbackVoice = voice;
  fallbackVoiceRef.current = voice;
  fallbackVoiceListeners.forEach((listener) => listener(voice));
}

export function VoiceSettingsProvider({ children }: { children: React.ReactNode }) {
  const [isVoiceMuted, setIsVoiceMuted] = useState(fallbackMuted);
  const isVoiceMutedRef = useRef(fallbackMuted);

  const [completionVoice, setCompletionVoiceState] = useState<CompletionVoice>(fallbackVoice);
  const completionVoiceRef = useRef<CompletionVoice>(fallbackVoice);

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(VOICE_MUTED_STORAGE_KEY),
      AsyncStorage.getItem(COMPLETION_VOICE_STORAGE_KEY),
    ])
      .then(([storedMuted, storedVoice]) => {
        if (!active) return;

        if (storedMuted !== null) {
          const muted = storedMuted === 'true';
          isVoiceMutedRef.current = muted;
          setIsVoiceMuted(muted);
          notifyFallbackMuted(muted);
        }

        if (isValidCompletionVoice(storedVoice)) {
          completionVoiceRef.current = storedVoice;
          setCompletionVoiceState(storedVoice);
          notifyFallbackVoice(storedVoice);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const setVoiceMuted = useCallback((muted: boolean) => {
    isVoiceMutedRef.current = muted;
    setIsVoiceMuted(muted);
    notifyFallbackMuted(muted);
    AsyncStorage.setItem(VOICE_MUTED_STORAGE_KEY, String(muted)).catch((error) => {
      console.warn('Failed to persist voice mute setting:', error);
    });
  }, []);

  const toggleVoiceMuted = useCallback(() => {
    setVoiceMuted(!isVoiceMutedRef.current);
  }, [setVoiceMuted]);

  const setCompletionVoice = useCallback((voice: CompletionVoice) => {
    completionVoiceRef.current = voice;
    setCompletionVoiceState(voice);
    notifyFallbackVoice(voice);
    AsyncStorage.setItem(COMPLETION_VOICE_STORAGE_KEY, voice).catch((error) => {
      console.warn('Failed to persist completion voice setting:', error);
    });
  }, []);

  return (
    <VoiceSettingsContext.Provider
      value={{
        isVoiceMuted,
        isVoiceMutedRef,
        setVoiceMuted,
        toggleVoiceMuted,
        completionVoice,
        completionVoiceRef,
        setCompletionVoice,
      }}
    >
      {children}
    </VoiceSettingsContext.Provider>
  );
}

export function useVoiceSettings(): VoiceSettingsContextValue {
  const ctx = useContext(VoiceSettingsContext);
  const [localMuted, setLocalMuted] = useState(fallbackMuted);
  const [localVoice, setLocalVoice] = useState<CompletionVoice>(fallbackVoice);

  useEffect(() => {
    if (ctx) return;
    fallbackMutedListeners.add(setLocalMuted);
    fallbackVoiceListeners.add(setLocalVoice);
    Promise.all([
      AsyncStorage.getItem(VOICE_MUTED_STORAGE_KEY),
      AsyncStorage.getItem(COMPLETION_VOICE_STORAGE_KEY),
    ])
      .then(([storedMuted, storedVoice]) => {
        if (storedMuted !== null) {
          notifyFallbackMuted(storedMuted === 'true');
        }
        if (isValidCompletionVoice(storedVoice)) {
          notifyFallbackVoice(storedVoice);
        }
      })
      .catch(() => {});

    return () => {
      fallbackMutedListeners.delete(setLocalMuted);
      fallbackVoiceListeners.delete(setLocalVoice);
    };
  }, [ctx]);

  const fallbackSetMuted = useCallback((muted: boolean) => {
    notifyFallbackMuted(muted);
    AsyncStorage.setItem(VOICE_MUTED_STORAGE_KEY, String(muted)).catch(() => {});
  }, []);

  const fallbackToggle = useCallback(() => {
    fallbackSetMuted(!fallbackMutedRef.current);
  }, [fallbackSetMuted]);

  const fallbackSetVoice = useCallback((voice: CompletionVoice) => {
    notifyFallbackVoice(voice);
    AsyncStorage.setItem(COMPLETION_VOICE_STORAGE_KEY, voice).catch(() => {});
  }, []);

  if (ctx) {
    return ctx;
  }

  return {
    isVoiceMuted: localMuted,
    isVoiceMutedRef: fallbackMutedRef,
    setVoiceMuted: fallbackSetMuted,
    toggleVoiceMuted: fallbackToggle,
    completionVoice: localVoice,
    completionVoiceRef: fallbackVoiceRef,
    setCompletionVoice: fallbackSetVoice,
  };
}
