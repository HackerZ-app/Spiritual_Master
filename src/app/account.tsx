import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/useAuth';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

export default function AccountScreen() {
  const {
    isReady,
    isConfigured,
    user,
    profile,
    isSyncing,
    lastSyncedAt,
    signIn,
    signUp,
    signOut,
    continueOffline,
    syncNow,
  } = useAuth();
  const { stats } = useJapaStorage();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async () => {
    if (submitting) return;
    triggerSelectionHaptic();
    setFeedback(null);

    if (!email.trim() || !password) {
      setFeedback({ ok: false, text: 'Please enter both email and password.' });
      return;
    }

    if (mode === 'signup' && password.length < 6) {
      setFeedback({ ok: false, text: 'Password must be at least 6 characters.' });
      return;
    }

    setSubmitting(true);
    const res =
      mode === 'signin'
        ? await signIn(email, password)
        : await signUp(email, password, displayName);
    setSubmitting(false);

    if (!res.ok) {
      setFeedback({ ok: false, text: res.error ?? 'Authentication failed.' });
      return;
    }

    if (res.needsEmailConfirmation) {
      setFeedback({
        ok: true,
        text: 'Account created! Please check your email to confirm before signing in.',
      });
      setMode('signin');
    } else {
      setFeedback({ ok: true, text: 'Signed in and syncing your Sadhana!' });
    }
  };

  const handleContinueOffline = () => {
    triggerSelectionHaptic();
    continueOffline();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (!isReady) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/');
                }
              }}
              hitSlop={8}
              style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
              accessibilityRole="button"
              accessibilityLabel="Back"
            >
              <Ionicons name="chevron-back" size={20} color={COLORS.textPrimary} />
            </Pressable>

            <View style={styles.titleBlock}>
              <Text style={styles.eyebrow}>CLOUD SYNC & SANGHA</Text>
              <Text style={styles.screenTitle}>Account</Text>
            </View>

            <View style={styles.topBarSpacer} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {user ? (
              <>
                <View style={styles.profileCard}>
                  <View style={styles.avatarLarge}>
                    <Ionicons name="person" size={28} color={COLORS.primary} />
                  </View>
                  <Text style={styles.profileName}>
                    {profile?.display_name ??
                      (user.user_metadata?.display_name as string | undefined) ??
                      'Sadhaka'}
                  </Text>
                  <Text style={styles.profileEmail}>{user.email}</Text>

                  <View style={styles.profileStatsRow}>
                    <View style={styles.profileStat}>
                      <Text style={styles.profileStatVal}>{stats.currentStreak}d</Text>
                      <Text style={styles.profileStatLbl}>Streak</Text>
                    </View>
                    <View style={styles.profileStatDivider} />
                    <View style={styles.profileStat}>
                      <Text style={styles.profileStatVal}>{stats.totalRounds}</Text>
                      <Text style={styles.profileStatLbl}>Rounds</Text>
                    </View>
                    <View style={styles.profileStatDivider} />
                    <View style={styles.profileStat}>
                      <Text style={styles.profileStatVal}>{stats.totalPoints}</Text>
                      <Text style={styles.profileStatLbl}>Points</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.syncCard}>
                  <View style={styles.syncInfo}>
                    <Ionicons name="cloud-done-outline" size={20} color={COLORS.success} />
                    <View style={styles.syncTextCol}>
                      <Text style={styles.syncTitle}>
                        {isSyncing ? 'Syncing with cloud...' : 'Cloud Sync Active'}
                      </Text>
                      <Text style={styles.syncSub}>
                        {lastSyncedAt
                          ? `Last synced ${new Date(lastSyncedAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`
                          : 'Your daily logs sync automatically'}
                      </Text>
                    </View>
                  </View>

                  <Pressable
                    onPress={() => {
                      triggerSelectionHaptic();
                      syncNow();
                    }}
                    disabled={isSyncing}
                    style={({ pressed }) => [
                      styles.syncNowBtn,
                      pressed && styles.syncNowPressed,
                    ]}
                  >
                    {isSyncing ? (
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    ) : (
                      <Text style={styles.syncNowText}>Sync Now</Text>
                    )}
                  </Pressable>
                </View>

                <Pressable
                  onPress={() => {
                    triggerSelectionHaptic();
                    signOut();
                  }}
                  style={({ pressed }) => [
                    styles.signOutBtn,
                    pressed && styles.signOutPressed,
                  ]}
                >
                  <Ionicons name="log-out-outline" size={16} color={COLORS.danger} />
                  <Text style={styles.signOutText}>Sign Out</Text>
                </Pressable>
              </>
            ) : (
              <>
                {!isConfigured ? (
                  <View style={styles.offlineInfoCard}>
                    <Ionicons name="cloud-offline-outline" size={20} color={COLORS.gold} />
                    <Text style={styles.offlineInfoText}>
                      Supabase keys are not configured in .env yet. Your Japa progress is
                      safely stored locally on this device.
                    </Text>
                  </View>
                ) : null}

                <View style={styles.authCard}>
                  <View style={styles.modeTabs}>
                    <Pressable
                      onPress={() => {
                        triggerSelectionHaptic();
                        setMode('signin');
                        setFeedback(null);
                      }}
                      style={[styles.modeTab, mode === 'signin' && styles.modeTabActive]}
                    >
                      <Text
                        style={[
                          styles.modeTabText,
                          mode === 'signin' && styles.modeTabTextActive,
                        ]}
                      >
                        Sign In
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => {
                        triggerSelectionHaptic();
                        setMode('signup');
                        setFeedback(null);
                      }}
                      style={[styles.modeTab, mode === 'signup' && styles.modeTabActive]}
                    >
                      <Text
                        style={[
                          styles.modeTabText,
                          mode === 'signup' && styles.modeTabTextActive,
                        ]}
                      >
                        Create Account
                      </Text>
                    </Pressable>
                  </View>

                  {mode === 'signup' ? (
                    <View style={styles.fieldGroup}>
                      <Text style={styles.fieldLabel}>Devotee / Display Name</Text>
                      <TextInput
                        value={displayName}
                        onChangeText={setDisplayName}
                        placeholder="e.g., Tarun"
                        placeholderTextColor={COLORS.textMuted}
                        autoCapitalize="words"
                        style={styles.input}
                      />
                    </View>
                  ) : null}

                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Email</Text>
                    <TextInput
                      value={email}
                      onChangeText={setEmail}
                      placeholder="you@example.com"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={styles.input}
                    />
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>Password</Text>
                    <TextInput
                      value={password}
                      onChangeText={setPassword}
                      placeholder="Minimum 6 characters"
                      placeholderTextColor={COLORS.textMuted}
                      secureTextEntry
                      style={styles.input}
                    />
                  </View>

                  {feedback ? (
                    <Text
                      style={[
                        styles.feedbackText,
                        feedback.ok ? styles.feedbackSuccess : styles.feedbackError,
                      ]}
                    >
                      {feedback.text}
                    </Text>
                  ) : null}

                  <Pressable
                    onPress={handleSubmit}
                    disabled={submitting || !isConfigured}
                    style={({ pressed }) => [
                      styles.submitBtn,
                      pressed && styles.submitBtnPressed,
                      (submitting || !isConfigured) && styles.submitBtnDisabled,
                    ]}
                  >
                    {submitting ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.submitBtnText}>
                        {mode === 'signin' ? 'Sign In & Sync' : 'Create Account'}
                      </Text>
                    )}
                  </Pressable>
                </View>

                <Pressable
                  onPress={handleContinueOffline}
                  style={({ pressed }) => [
                    styles.offlineBtn,
                    pressed && styles.offlineBtnPressed,
                  ]}
                >
                  <Text style={styles.offlineBtnText}>Continue Offline (Local Only)</Text>
                </Pressable>
              </>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: SPACING.md + 4,
    paddingTop: SPACING.sm,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  titleBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.gold,
  },
  screenTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
    color: COLORS.textPrimary,
  },
  topBarSpacer: {
    width: 40,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  profileCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 6,
  },
  avatarLarge: {
    width: 60,
    height: 60,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  profileName: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    color: COLORS.textPrimary,
  },
  profileEmail: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  profileStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    width: '100%',
  },
  profileStat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  profileStatVal: {
    fontFamily: FONTS.sansBold,
    fontSize: 18,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  profileStatLbl: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  profileStatDivider: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.borderSubtle,
  },
  syncCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  syncInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  syncTextCol: {
    flex: 1,
    gap: 2,
  },
  syncTitle: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  syncSub: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  syncNowBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
  },
  syncNowPressed: {
    backgroundColor: COLORS.goldSoft,
  },
  syncNowText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.primary,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerSoft,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: RADII.md,
    paddingVertical: 13,
  },
  signOutPressed: {
    opacity: 0.85,
  },
  signOutText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.danger,
  },
  offlineInfoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    borderRadius: RADII.md,
    padding: SPACING.md,
  },
  offlineInfoText: {
    flex: 1,
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSecondary,
  },
  authCard: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    padding: 4,
    gap: 4,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADII.sm,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modeTabText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  modeTabTextActive: {
    color: COLORS.primary,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  feedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
  feedbackSuccess: {
    color: COLORS.success,
  },
  feedbackError: {
    color: COLORS.danger,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnPressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  offlineBtn: {
    paddingVertical: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  offlineBtnPressed: {
    backgroundColor: COLORS.borderSubtle,
  },
  offlineBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
