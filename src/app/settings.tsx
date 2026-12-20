import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppDrawer } from '@/components/AppDrawer';
import { CompletionVoiceSelector } from '@/components/CompletionVoiceSelector';
import { HeaderBar } from '@/components/HeaderBar';
import { ThemedScreenBackground } from '@/components/ThemedScreenBackground';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

const RESET_FEEDBACK_DURATION_MS = 2200;

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { stats } = useJapaStorage();
  const {
    circleMode,
    showRoundTimer,
    setCircleMode,
    resetFloatingPos,
    setShowRoundTimer,
  } = useAppSettings();
  const { isVoiceMuted, setVoiceMuted, completionVoice } = useVoiceSettings();

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [resetConfirmed, setResetConfirmed] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDraggable = circleMode === 'draggable';
  const hasCoolShadow = Boolean(colors.cardShadowColor);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  const handleToggleCircleMode = (nextDraggable: boolean) => {
    triggerSelectionHaptic();
    setCircleMode(nextDraggable ? 'draggable' : 'fixed');
  };

  const handleResetFloatingPosition = () => {
    triggerSelectionHaptic();
    resetFloatingPos();
    setResetConfirmed(true);
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setResetConfirmed(false);
      resetTimerRef.current = null;
    }, RESET_FEEDBACK_DURATION_MS);
  };

  const handleToggleRoundTimer = (enabled: boolean) => {
    triggerSelectionHaptic();
    setShowRoundTimer(enabled);
  };

  const handleToggleVoiceCues = (enabled: boolean) => {
    triggerSelectionHaptic();
    setVoiceMuted(!enabled);
  };

  const voiceCueSubtitle = isVoiceMuted
    ? 'Muted (quiet mode)'
    : completionVoice === 'gauranga'
      ? '“Hare Krishna” & “Gauranga”'
      : '“Hare Krishna” & “Hari Bol”';

  return (
    <ThemedScreenBackground>
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom', 'left', 'right']}
      >
        <View style={styles.container}>
          <HeaderBar
            greeting="PREFERENCES"
            dateText="Settings"
            streakDays={stats.currentStreak}
            totalPoints={stats.totalPoints}
            onPressMenu={() => {
              triggerSelectionHaptic();
              setDrawerVisible(true);
            }}
            onPressSadhana={() => {
              triggerSelectionHaptic();
              router.push('/sadhana');
            }}
          />

          <View style={styles.sectionHeader}>
            <Pressable
              onPress={handleBack}
              hitSlop={8}
              style={({ pressed }) => [
                styles.backBtn,
                {
                  backgroundColor: hasCoolShadow
                    ? colors.surfaceCard
                    : colors.surface,
                  borderColor: colors.cardBorder,
                },
                pressed && { backgroundColor: colors.primarySoft },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Back"
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={colors.textPrimary}
              />
            </Pressable>

            <View style={styles.sectionTitleBlock}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
                Settings
              </Text>
              <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
                Customize your chanting bead layout & voice cues
              </Text>
              <Text style={[styles.sadhanaDayNote, { color: colors.textMuted }]}>
                Sadhana day runs 3:00 AM – 3:00 AM
              </Text>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: isDraggable ? 180 : SPACING.xl * 2 },
            ]}
          >
            {/* Card 1 — Chanting Circle Layout */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surfaceCard,
                  borderColor: colors.cardBorder,
                },
                hasCoolShadow && {
                  shadowColor: colors.cardShadowColor,
                  shadowOpacity: 0.16,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 4,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <View
                    style={[
                      styles.iconBadge,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.goldSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isDraggable ? 'move-outline' : 'radio-button-on-outline'}
                      size={18}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.cardTitleCol}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      Chanting Circle Mode
                    </Text>
                    <Text style={[styles.cardEyebrow, { color: colors.gold }]}>
                      {isDraggable ? 'Floating overlay active' : 'Centered on home screen'}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.modePill,
                    {
                      backgroundColor: isDraggable
                        ? colors.primarySoft
                        : colors.surfaceRecessed,
                      borderColor: isDraggable ? colors.goldSoft : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modePillText,
                      {
                        color: isDraggable
                          ? colors.primary
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {isDraggable ? 'Draggable' : 'Fixed'}
                  </Text>
                </View>
              </View>

              <View
                style={[
                  styles.switchRow,
                  {
                    backgroundColor: colors.surfaceRecessed,
                    borderColor: colors.borderHairline,
                  },
                ]}
              >
                <Pressable
                  onPress={() => handleToggleCircleMode(false)}
                  style={styles.modeLabelBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Set chanting circle to Fixed mode"
                >
                  <Text
                    style={[
                      styles.modeLabelText,
                      {
                        color: !isDraggable
                          ? colors.primary
                          : colors.textMuted,
                        fontFamily: !isDraggable
                          ? FONTS.sansBold
                          : FONTS.sansMedium,
                      },
                    ]}
                  >
                    Fixed
                  </Text>
                </Pressable>

                <Switch
                  value={isDraggable}
                  onValueChange={handleToggleCircleMode}
                  trackColor={{
                    false: colors.border,
                    true: colors.primarySoft,
                  }}
                  thumbColor={
                    isDraggable ? colors.primary : colors.surfaceElevated
                  }
                  ios_backgroundColor={colors.border}
                  accessibilityLabel="Toggle chanting circle between Fixed and Draggable"
                />

                <Pressable
                  onPress={() => handleToggleCircleMode(true)}
                  style={styles.modeLabelBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Set chanting circle to Draggable mode"
                >
                  <Text
                    style={[
                      styles.modeLabelText,
                      {
                        color: isDraggable
                          ? colors.primary
                          : colors.textMuted,
                        fontFamily: isDraggable
                          ? FONTS.sansBold
                          : FONTS.sansMedium,
                      },
                    ]}
                  >
                    Draggable
                  </Text>
                </Pressable>
              </View>

              <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                <Text style={{ fontFamily: FONTS.sansSemiBold, color: colors.textPrimary }}>
                  Fixed
                </Text>
                {' keeps the full-size chanting circle centered on the main screen. '}
                <Text style={{ fontFamily: FONTS.sansSemiBold, color: colors.textPrimary }}>
                  Draggable
                </Text>
                {' shrinks it into a compact floating bead ring you can drag anywhere over the app with one thumb.'}
              </Text>

              {isDraggable ? (
                <Pressable
                  onPress={handleResetFloatingPosition}
                  style={({ pressed }) => [
                    styles.resetBtn,
                    {
                      backgroundColor: pressed
                        ? colors.primarySoft
                        : colors.surfaceElevated,
                      borderColor: resetConfirmed
                        ? colors.success
                        : colors.border,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Reset floating circle position to default"
                >
                  <Ionicons
                    name={resetConfirmed ? 'checkmark-circle-outline' : 'locate-outline'}
                    size={16}
                    color={resetConfirmed ? colors.success : colors.primary}
                  />
                  <Text
                    style={[
                      styles.resetBtnText,
                      {
                        color: resetConfirmed
                          ? colors.success
                          : colors.textPrimary,
                      },
                    ]}
                  >
                    {resetConfirmed
                      ? 'Floating Position Reset ✓'
                      : 'Reset Floating Position'}
                  </Text>
                </Pressable>
              ) : null}
            </View>

            {/* Card 2 — Round Timer */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surfaceCard,
                  borderColor: colors.cardBorder,
                },
                hasCoolShadow && {
                  shadowColor: colors.cardShadowColor,
                  shadowOpacity: 0.16,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 4,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <View
                    style={[
                      styles.iconBadge,
                      {
                        backgroundColor: showRoundTimer
                          ? colors.primarySoft
                          : colors.surfaceRecessed,
                        borderColor: showRoundTimer
                          ? colors.goldSoft
                          : colors.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name="hourglass-outline"
                      size={18}
                      color={showRoundTimer ? colors.primary : colors.textMuted}
                    />
                  </View>

                  <View style={styles.cardTitleCol}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      Round Timer
                    </Text>
                    <Text
                      style={[
                        styles.cardEyebrow,
                        {
                          color: showRoundTimer ? colors.gold : colors.textMuted,
                        },
                      ]}
                    >
                      {showRoundTimer ? 'Active during chanting' : 'Hidden'}
                    </Text>
                  </View>
                </View>

                <Switch
                  value={showRoundTimer}
                  onValueChange={handleToggleRoundTimer}
                  trackColor={{
                    false: colors.border,
                    true: colors.primarySoft,
                  }}
                  thumbColor={
                    showRoundTimer ? colors.primary : colors.surfaceElevated
                  }
                  ios_backgroundColor={colors.border}
                  accessibilityLabel="Toggle Round Timer visibility"
                />
              </View>

              <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                Track how long each 108-bead round takes with smart auto-pause
              </Text>
            </View>

            {/* Card 3 — Voice Cues */}
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surfaceCard,
                  borderColor: colors.cardBorder,
                },
                hasCoolShadow && {
                  shadowColor: colors.cardShadowColor,
                  shadowOpacity: 0.16,
                  shadowRadius: 12,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 4,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleRow}>
                  <View
                    style={[
                      styles.iconBadge,
                      {
                        backgroundColor: isVoiceMuted
                          ? colors.surfaceRecessed
                          : colors.primarySoft,
                        borderColor: isVoiceMuted
                          ? colors.border
                          : colors.goldSoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name={
                        isVoiceMuted
                          ? 'volume-mute-outline'
                          : 'volume-high-outline'
                      }
                      size={18}
                      color={isVoiceMuted ? colors.textMuted : colors.primary}
                    />
                  </View>

                  <View style={styles.cardTitleCol}>
                    <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                      Voice Cues
                    </Text>
                    <Text
                      style={[
                        styles.cardEyebrow,
                        {
                          color: isVoiceMuted ? colors.textMuted : colors.gold,
                        },
                      ]}
                    >
                      {voiceCueSubtitle}
                    </Text>
                  </View>
                </View>

                <Switch
                  value={!isVoiceMuted}
                  onValueChange={handleToggleVoiceCues}
                  trackColor={{
                    false: colors.border,
                    true: colors.primarySoft,
                  }}
                  thumbColor={
                    !isVoiceMuted ? colors.primary : colors.surfaceElevated
                  }
                  ios_backgroundColor={colors.border}
                  accessibilityLabel={
                    isVoiceMuted ? 'Enable voice cues' : 'Mute voice cues'
                  }
                />
              </View>

              <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                Spoken devotional cues play gently during reminders and chanting
                milestones when enabled.
              </Text>
            </View>

            {/* Card 3 — Round Completion Voice */}
            <CompletionVoiceSelector />
          </ScrollView>
        </View>

        <AppDrawer
          visible={drawerVisible}
          onClose={() => setDrawerVisible(false)}
        />
      </SafeAreaView>
    </ThemedScreenBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: SPACING.md + 4,
    paddingTop: SPACING.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm + 4,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitleBlock: {
    flex: 1,
  },
  sectionTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
  },
  sectionSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    marginTop: 1,
  },
  sadhanaDayNote: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    marginTop: 2,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  card: {
    width: '100%',
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardTitleCol: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 16,
  },
  cardEyebrow: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    marginTop: 1,
  },
  modePill: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexShrink: 0,
  },
  modePillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  modeLabelBtn: {
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  modeLabelText: {
    fontSize: 14,
  },
  helperText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: RADII.sm,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  resetBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
});

