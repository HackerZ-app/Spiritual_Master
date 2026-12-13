import * as Updates from 'expo-updates';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

export type AppUpdateStatus =
  | 'idle'
  | 'checking'
  | 'downloading'
  | 'ready'
  | 'up_to_date'
  | 'unavailable'
  | 'error';

export interface AppUpdatesState {
  status: AppUpdateStatus;
  statusMessage: string;
  hasUpdate: boolean;
}

export interface UseAppUpdatesResult extends AppUpdatesState {
  checkAndApplyUpdate: () => Promise<void>;
}

const TRANSIENT_MESSAGE_DURATION_MS = 3500;
const UNAVAILABLE_MESSAGE = 'OTA updates run in the installed APK';

function canRunOtaUpdates(): boolean {
  return Platform.OS !== 'web' && !__DEV__ && Updates.isEnabled;
}

let currentState: AppUpdatesState = {
  status: 'idle',
  statusMessage: '',
  hasUpdate: false,
};

const listeners = new Set<() => void>();
let resetTimer: ReturnType<typeof setTimeout> | null = null;
let hasStartedLaunchCheck = false;
let launchCheckPromise: Promise<void> | null = null;

function clearResetTimer() {
  if (resetTimer) {
    clearTimeout(resetTimer);
    resetTimer = null;
  }
}

function setSharedState(next: AppUpdatesState) {
  currentState = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): AppUpdatesState {
  return currentState;
}

function scheduleResetToRestState() {
  clearResetTimer();
  resetTimer = setTimeout(() => {
    resetTimer = null;
    if (currentState.hasUpdate) {
      setSharedState({
        status: 'ready',
        statusMessage: 'Update ready! Tap to restart',
        hasUpdate: true,
      });
    } else {
      setSharedState({
        status: 'idle',
        statusMessage: '',
        hasUpdate: false,
      });
    }
  }, TRANSIENT_MESSAGE_DURATION_MS);
}

async function runSilentLaunchCheck(): Promise<void> {
  if (!canRunOtaUpdates()) return;

  try {
    const checkResult = await Updates.checkForUpdateAsync();
    if (!checkResult.isAvailable) return;

    const fetchResult = await Updates.fetchUpdateAsync();
    if (fetchResult.isNew || fetchResult.isRollBackToEmbedded) {
      clearResetTimer();
      setSharedState({
        status: 'ready',
        statusMessage: 'Update ready! Tap to restart',
        hasUpdate: true,
      });
    }
  } catch (error) {
    console.warn('Silent OTA update check failed:', error);
  }
}

export function useAppUpdates(): UseAppUpdatesResult {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    if (!hasStartedLaunchCheck) {
      hasStartedLaunchCheck = true;
      launchCheckPromise = runSilentLaunchCheck().finally(() => {
        launchCheckPromise = null;
      });
    }
  }, []);

  const checkAndApplyUpdate = useCallback(async () => {
    if (!canRunOtaUpdates()) {
      clearResetTimer();
      setSharedState({
        status: 'unavailable',
        statusMessage: UNAVAILABLE_MESSAGE,
        hasUpdate: false,
      });
      return;
    }

    if (launchCheckPromise) {
      await launchCheckPromise;
    }

    if (
      currentState.status === 'checking' ||
      currentState.status === 'downloading'
    ) {
      return;
    }

    if (currentState.status === 'ready') {
      try {
        await Updates.reloadAsync();
      } catch (error) {
        console.warn('Failed to reload into downloaded OTA update:', error);
        setSharedState({
          status: 'error',
          statusMessage: 'Could not check right now',
          hasUpdate: currentState.hasUpdate,
        });
        scheduleResetToRestState();
      }
      return;
    }

    clearResetTimer();
    setSharedState({
      status: 'checking',
      statusMessage: 'Checking for updates...',
      hasUpdate: currentState.hasUpdate,
    });

    try {
      const result = await Updates.checkForUpdateAsync();

      if (!result.isAvailable) {
        setSharedState({
          status: 'up_to_date',
          statusMessage: 'App is up to date',
          hasUpdate: false,
        });
        scheduleResetToRestState();
        return;
      }

      setSharedState({
        status: 'downloading',
        statusMessage: 'Downloading latest version...',
        hasUpdate: false,
      });

      const fetchResult = await Updates.fetchUpdateAsync();
      if (!fetchResult.isNew && !fetchResult.isRollBackToEmbedded) {
        setSharedState({
          status: 'up_to_date',
          statusMessage: 'App is up to date',
          hasUpdate: false,
        });
        scheduleResetToRestState();
        return;
      }

      setSharedState({
        status: 'ready',
        statusMessage: 'Update ready! Tap to restart',
        hasUpdate: true,
      });

      await Updates.reloadAsync();
    } catch (error) {
      console.warn('OTA update check failed:', error);
      setSharedState({
        status: 'error',
        statusMessage: 'Could not check right now',
        hasUpdate: currentState.hasUpdate,
      });
      scheduleResetToRestState();
    }
  }, []);

  return {
    status: state.status,
    statusMessage: state.statusMessage,
    hasUpdate: state.hasUpdate,
    checkAndApplyUpdate,
  };
}
