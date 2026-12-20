import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Updates from 'expo-updates';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { CURRENT_WHATS_NEW, WhatsNewRelease } from '@/constants/whatsNew';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useAuth } from '@/hooks/useAuth';
import { useBadges } from '@/hooks/useBadges';
import { useDailyShloka } from '@/hooks/useDailyShloka';
import { useJapaStorage } from '@/hooks/useJapaStorage';

export const LAST_SEEN_WHATS_NEW_KEY = '@japa/last_seen_whats_new_id_v1';
const LAST_SEEN_WHATS_NEW_META_KEY = '@japa/last_seen_whats_new_meta_v1';

interface SafeUpdatesMetadata {
  updateId: string | null;
  isEmbeddedLaunch: boolean | null;
}

function getSafeUpdatesMetadata(): SafeUpdatesMetadata {
  if (Platform.OS === 'web') {
    return { updateId: null, isEmbeddedLaunch: null };
  }

  try {
    return {
      updateId: typeof Updates.updateId === 'string' ? Updates.updateId : null,
      isEmbeddedLaunch:
        typeof Updates.isEmbeddedLaunch === 'boolean'
          ? Updates.isEmbeddedLaunch
          : null,
    };
  } catch {
    return { updateId: null, isEmbeddedLaunch: null };
  }
}

export interface UseWhatsNewTourResult {
  visible: boolean;
  release: WhatsNewRelease;
  dismissTour: () => void;
}

export function useWhatsNewTour(): UseWhatsNewTourResult {
  const { isReady: authReady } = useAuth();
  const { isLoaded: settingsLoaded } = useAppSettings();
  const { isLoaded: japaLoaded } = useJapaStorage();
  const { isLoaded: badgesLoaded, pendingCelebrationBadge } = useBadges();
  const { isLoaded: shlokaLoaded, justUnlockedModalVisible } = useDailyShloka();

  const [storageLoaded, setStorageLoaded] = useState(false);
  const [lastSeenId, setLastSeenId] = useState<string | null>(null);
  const [dismissedInSession, setDismissedInSession] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(LAST_SEEN_WHATS_NEW_KEY)
      .then((raw) => {
        if (!active) return;
        setLastSeenId(typeof raw === 'string' && raw.length > 0 ? raw : null);
      })
      .catch((error) => {
        console.warn("Failed to read What's New tour state:", error);
      })
      .finally(() => {
        if (active) {
          setStorageLoaded(true);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const dismissTour = useCallback(() => {
    setDismissedInSession(true);
    setLastSeenId(CURRENT_WHATS_NEW.id);

    void AsyncStorage.setItem(
      LAST_SEEN_WHATS_NEW_KEY,
      CURRENT_WHATS_NEW.id
    ).catch((error) => {
      console.warn("Failed to save What's New tour state:", error);
    });

    const meta = getSafeUpdatesMetadata();
    if (meta.updateId || meta.isEmbeddedLaunch !== null) {
      void AsyncStorage.setItem(
        LAST_SEEN_WHATS_NEW_META_KEY,
        JSON.stringify({
          releaseId: CURRENT_WHATS_NEW.id,
          updateId: meta.updateId,
          isEmbeddedLaunch: meta.isEmbeddedLaunch,
          seenAt: new Date().toISOString(),
        })
      ).catch(() => {});
    }
  }, []);

  const allHydrated =
    storageLoaded &&
    authReady &&
    settingsLoaded &&
    japaLoaded &&
    badgesLoaded &&
    shlokaLoaded;

  const hasBlockingModal =
    Boolean(pendingCelebrationBadge) || justUnlockedModalVisible;

  const visible =
    allHydrated &&
    !hasBlockingModal &&
    !dismissedInSession &&
    lastSeenId !== CURRENT_WHATS_NEW.id;

  return {
    visible,
    release: CURRENT_WHATS_NEW,
    dismissTour,
  };
}
