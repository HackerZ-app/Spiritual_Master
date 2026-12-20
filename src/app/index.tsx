import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppDrawer } from '@/components/AppDrawer';
import { BeadCounter } from '@/components/BeadCounter';
import { CelebrationBanner } from '@/components/CelebrationBanner';
import { ControlsBar } from '@/components/ControlsBar';
import { GoalModal } from '@/components/GoalModal';
import { GoalProgress } from '@/components/GoalProgress';
import { HeaderBar } from '@/components/HeaderBar';
import { RealisticMala3D } from '@/components/RealisticMala3D';
import { ResetConfirmModal } from '@/components/ResetConfirmModal';
import { RoundTimerPill } from '@/components/RoundTimerPill';
import { ShareSanghaModal } from '@/components/ShareSanghaModal';
import { ThemedScreenBackground } from '@/components/ThemedScreenBackground';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useAuth } from '@/hooks/useAuth';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, SPACING } from '@/theme/tokens';
import { formatDisplayDate } from '@/utils/date';
import {
  triggerBeadTapHaptic,
  triggerRoundCompleteHaptic,
  triggerSelectionHaptic,
} from '@/utils/haptics';
import { speakRoundCompletion } from '@/utils/speech';

const CELEBRATION_DURATION_MS = 3200;

export default function ChantingScreen() {
  const {
    isLoaded,
    currentBeads,
    completedRoundsToday,
    dailyGoal,
    lastActiveDate,
    stats,
    incrementBead,
    undoBead,
    resetCurrentRound,
    setDailyGoal,
  } = useJapaStorage();
  const { user, profile } = useAuth();
  const { isVoiceMutedRef, completionVoice, completionVoiceRef } = useVoiceSettings();
  const { circleMode } = useAppSettings();
  const { theme, colors } = useTheme();

  const greeting = useMemo(() => {
    if (!user) return 'Hare Krishna';
    const rawName =
      profile?.display_name ??
      (user.user_metadata?.display_name as string | undefined) ??
      user.email?.split('@')[0] ??
      '';
    const firstName = rawName.trim().split(/\s+/)[0];
    return firstName ? `Hare Krishna, ${firstName}` : 'Hare Krishna';
  }, [user, profile?.display_name]);

  const [celebrationVisible, setCelebrationVisible] = useState(false);
  const [celebrationRounds, setCelebrationRounds] = useState(0);
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [resetModalVisible, setResetModalVisible] = useState(false);
  const [shareModalVisible, setShareModalVisible] = useState(false);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const celebrationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Recompute display date when lastActiveDate rolls over
  const displayDate = useMemo(() => {
    void lastActiveDate;
    return formatDisplayDate();
  }, [lastActiveDate]);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current) {
        clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const showCelebration = useCallback((roundsCompleted: number) => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
    }
    setCelebrationRounds(roundsCompleted);
    setCelebrationVisible(true);

    celebrationTimerRef.current = setTimeout(() => {
      setCelebrationVisible(false);
      celebrationTimerRef.current = null;
    }, CELEBRATION_DURATION_MS);
  }, []);

  const dismissCelebration = useCallback(() => {
    if (celebrationTimerRef.current) {
      clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    setCelebrationVisible(false);
  }, []);

  const handlePressBead = useCallback(() => {
    const result = incrementBead();
    if (result.roundCompleted) {
      triggerRoundCompleteHaptic();
      showCelebration(result.completedRoundsToday);
      if (!isVoiceMutedRef.current) {
        speakRoundCompletion(completionVoiceRef.current).catch(() => {});
      }
    } else {
      triggerBeadTapHaptic();
    }
  }, [completionVoiceRef, incrementBead, isVoiceMutedRef, showCelebration]);

  const handleUndo = useCallback(() => {
    const didUndo = undoBead();
    if (didUndo) {
      triggerSelectionHaptic();
    }
  }, [undoBead]);

  const handleResetConfirm = useCallback(() => {
    resetCurrentRound();
    setResetModalVisible(false);
    triggerSelectionHaptic();
  }, [resetCurrentRound]);

  if (!isLoaded) {
    return (
      <ThemedScreenBackground>
        <SafeAreaView style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </SafeAreaView>
      </ThemedScreenBackground>
    );
  }

  return (
    <ThemedScreenBackground>
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom', 'left', 'right']}
      >
      <View style={styles.screen}>
        <CelebrationBanner
          visible={celebrationVisible}
          completedRounds={celebrationRounds}
          completionVoice={completionVoice}
          onDismiss={dismissCelebration}
          onShare={() => {
            dismissCelebration();
            triggerSelectionHaptic();
            setShareModalVisible(true);
          }}
        />

        <View style={styles.topSection}>
          <HeaderBar
            dateText={displayDate}
            greeting={greeting}
            streakDays={stats.currentStreak}
            totalPoints={stats.totalPoints}
            enableIntroMantra
            onPressMenu={() => {
              triggerSelectionHaptic();
              setDrawerVisible(true);
            }}
            onPressSadhana={() => {
              triggerSelectionHaptic();
              router.push('/sadhana');
            }}
          />
          <GoalProgress
            completedRounds={completedRoundsToday}
            dailyGoal={dailyGoal}
            onEditGoal={() => setGoalModalVisible(true)}
          />
          <RoundTimerPill />
        </View>

        <View style={styles.heroSection}>
          {circleMode === 'fixed' ? (
            theme.id === 'tulsi_mala_3d' ? (
              <RealisticMala3D
                currentBeads={currentBeads}
                onPressBead={handlePressBead}
              />
            ) : (
              <BeadCounter
                currentBeads={currentBeads}
                onPressBead={handlePressBead}
              />
            )
          ) : (
            <Text
              style={[styles.floatingCaption, { color: colors.textMuted }]}
            >
              Tap or drag the floating bead ring anywhere
            </Text>
          )}
        </View>

        <View style={styles.bottomSection}>
          <ControlsBar
            canUndo={currentBeads > 0}
            canReset={currentBeads > 0}
            onUndo={handleUndo}
            onResetPress={() => setResetModalVisible(true)}
          />
        </View>
      </View>

      <GoalModal
        visible={goalModalVisible}
        currentGoal={dailyGoal}
        onClose={() => setGoalModalVisible(false)}
        onSave={setDailyGoal}
      />

      <ResetConfirmModal
        visible={resetModalVisible}
        currentBeads={currentBeads}
        onCancel={() => setResetModalVisible(false)}
        onConfirm={handleResetConfirm}
      />

      <ShareSanghaModal
        visible={shareModalVisible}
        onClose={() => setShareModalVisible(false)}
      />

      <AppDrawer
        visible={drawerVisible}
        onClose={() => setDrawerVisible(false)}
      />
      </SafeAreaView>
    </ThemedScreenBackground>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
  },
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: SPACING.md + 4,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    justifyContent: 'space-between',
  },
  topSection: {
    gap: SPACING.sm + 4,
  },
  heroSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.sm,
  },
  bottomSection: {
    paddingBottom: SPACING.xs,
  },
  floatingCaption: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    textAlign: 'center',
  },
});
