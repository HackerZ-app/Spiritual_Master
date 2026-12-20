import {
  CormorantGaramond_400Regular,
  CormorantGaramond_500Medium,
  CormorantGaramond_600SemiBold,
  CormorantGaramond_700Bold,
} from '@expo-google-fonts/cormorant-garamond';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BadgeUnlockModal } from '@/components/BadgeUnlockModal';
import { FloatingBeadOverlay } from '@/components/FloatingBeadOverlay';
import { ShlokaUnlockModal } from '@/components/ShlokaUnlockModal';
import { WhatsNewTourModal } from '@/components/WhatsNewTourModal';
import { AppSettingsProvider } from '@/hooks/useAppSettings';
import { AuthProvider } from '@/hooks/useAuth';
import { BadgesProvider } from '@/hooks/useBadges';
import { DailyShlokaProvider } from '@/hooks/useDailyShloka';
import { JapaStorageProvider } from '@/hooks/useJapaStorage';
import { RemindersProvider } from '@/hooks/useReminders';
import { useVoiceSettings, VoiceSettingsProvider } from '@/hooks/useVoiceSettings';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { configureNotificationHandler, JAPA_REMINDER_SOURCE } from '@/utils/reminders';
import { speakHareKrishnaReminder } from '@/utils/speech';

SplashScreen.preventAutoHideAsync().catch(() => {});
configureNotificationHandler();

function NotificationListeners() {
  const { isVoiceMutedRef } = useVoiceSettings();

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const handleNotificationReceived = (notification: Notifications.Notification) => {
      const source = notification.request?.content?.data?.source;
      if (source === JAPA_REMINDER_SOURCE && !isVoiceMutedRef.current) {
        speakHareKrishnaReminder().catch(() => {});
      }
    };

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null,
      speakCue: boolean
    ) => {
      if (!response) return;
      const data = response.notification?.request?.content?.data;
      const route = data?.route;
      if (typeof route === 'string' && route.startsWith('/')) {
        router.navigate(route as '/');
      }
      if (speakCue && data?.source === JAPA_REMINDER_SOURCE && !isVoiceMutedRef.current) {
        speakHareKrishnaReminder().catch(() => {});
      }
    };

    Notifications.getLastNotificationResponseAsync()
      .then((res) => handleNotificationResponse(res, true))
      .catch(() => {});

    const receivedSubscription = Notifications.addNotificationReceivedListener(
      handleNotificationReceived
    );

    const responseSubscription = Notifications.addNotificationResponseReceivedListener(
      (res) => handleNotificationResponse(res, true)
    );

    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, [isVoiceMutedRef]);

  return null;
}

function RootNavigator() {
  const { theme, colors } = useTheme();
  return (
    <>
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <NotificationListeners />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      />
      <FloatingBeadOverlay />
      <BadgeUnlockModal />
      <ShlokaUnlockModal />
      <WhatsNewTourModal />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_400Regular,
    CormorantGaramond_500Medium,
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppSettingsProvider>
          <VoiceSettingsProvider>
            <JapaStorageProvider>
              <BadgesProvider>
                <AuthProvider>
                  <DailyShlokaProvider>
                    <RemindersProvider>
                      <RootNavigator />
                    </RemindersProvider>
                  </DailyShlokaProvider>
                </AuthProvider>
              </BadgesProvider>
            </JapaStorageProvider>
          </VoiceSettingsProvider>
        </AppSettingsProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
