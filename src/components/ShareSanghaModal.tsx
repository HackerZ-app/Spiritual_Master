import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAuth } from '@/hooks/useAuth';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { shareProgressToSangha } from '@/utils/cloudSync';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface ShareSanghaModalProps {
  visible: boolean;
  onClose: () => void;
  onShared?: () => void;
}

const MAX_NOTE_LENGTH = 140;

function ShareSanghaModalContent({
  onClose,
  onShared,
}: Omit<ShareSanghaModalProps, 'visible'>) {
  const { user, profile, isConfigured } = useAuth();
  const { completedRoundsToday, dailyGoal, todayRecord, stats } = useJapaStorage();

  const [reflectionNote, setReflectionNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const displayName =
    profile?.display_name ??
    (user?.user_metadata?.display_name as string | undefined) ??
    'Sadhaka';

  const handleShare = async () => {
    if (!user || isSubmitting) return;
    triggerSelectionHaptic();
    setIsSubmitting(true);
    setErrorMsg(null);

    const res = await shareProgressToSangha({
      userId: user.id,
      roundsShared: completedRoundsToday,
      dailyGoal,
      streakCount: stats.currentStreak,
      reflectionNote,
    });

    setIsSubmitting(false);

    if (res.ok) {
      onShared?.();
      onClose();
    } else {
      setErrorMsg(res.error ?? 'Could not share with Sangha. Please try again.');
    }
  };

  const handleGoToSignIn = () => {
    triggerSelectionHaptic();
    onClose();
    router.push('/account');
  };

  return (
    <Pressable style={styles.backdrop} onPress={onClose}>
      <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
        <Text style={styles.title}>Share with Sangha</Text>

        <View style={styles.previewBadge}>
          <Text style={styles.previewText}>
            {displayName} completed{' '}
            <Text style={styles.previewStrong}>
              {completedRoundsToday}/{dailyGoal}
            </Text>{' '}
            rounds today • 🔥 {stats.currentStreak}-day streak • +{todayRecord.pointsEarned} pts
          </Text>
        </View>

        {!user ? (
          <View style={styles.signInPrompt}>
            <Text style={styles.signInPromptText}>
              {isConfigured
                ? 'Sign in to share your sadhana progress and encourage fellow devotees.'
                : 'Configure Supabase in .env and sign in to share with the Sangha community.'}
            </Text>
            <View style={styles.actionsRow}>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.actionBtn,
                  styles.cancelBtn,
                  pressed && styles.cancelPressed,
                ]}
              >
                <Text style={styles.cancelText}>Close</Text>
              </Pressable>
              <Pressable
                onPress={handleGoToSignIn}
                style={({ pressed }) => [
                  styles.actionBtn,
                  styles.saveBtn,
                  pressed && styles.savePressed,
                ]}
              >
                <Text style={styles.saveText}>Sign In</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.inputGroup}>
              <View style={styles.inputLabelRow}>
                <Text style={styles.inputLabel}>Spiritual Reflection (optional)</Text>
                <Text style={styles.charCount}>
                  {reflectionNote.length}/{MAX_NOTE_LENGTH}
                </Text>
              </View>
              <TextInput
                value={reflectionNote}
                onChangeText={(text) => setReflectionNote(text.slice(0, MAX_NOTE_LENGTH))}
                placeholder="e.g., Chanted peacefully during Brahma Muhurta"
                placeholderTextColor={COLORS.textMuted}
                multiline
                maxLength={MAX_NOTE_LENGTH}
                style={styles.textInput}
              />
            </View>

            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

            <View style={styles.actionsRow}>
              <Pressable
                onPress={onClose}
                disabled={isSubmitting}
                style={({ pressed }) => [
                  styles.actionBtn,
                  styles.cancelBtn,
                  pressed && styles.cancelPressed,
                ]}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleShare}
                disabled={isSubmitting}
                style={({ pressed }) => [
                  styles.actionBtn,
                  styles.saveBtn,
                  pressed && styles.savePressed,
                ]}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <View style={styles.shareBtnInner}>
                    <Ionicons name="sparkles" size={14} color="#FFFFFF" />
                    <Text style={styles.saveText}>Share with Sangha</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </>
        )}
      </Pressable>
    </Pressable>
  );
}

export function ShareSanghaModal({
  visible,
  onClose,
  onShared,
}: ShareSanghaModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {visible ? <ShareSanghaModalContent onClose={onClose} onShared={onShared} /> : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: COLORS.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    gap: SPACING.md,
  },
  title: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  previewBadge: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    borderRadius: RADII.md,
    padding: SPACING.sm + 4,
  },
  previewText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  previewStrong: {
    fontFamily: FONTS.sansBold,
    color: COLORS.primary,
  },
  signInPrompt: {
    gap: SPACING.md,
  },
  signInPromptText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  inputGroup: {
    gap: 6,
  },
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inputLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  charCount: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    color: COLORS.textMuted,
    fontVariant: ['tabular-nums'],
  },
  textInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    padding: SPACING.sm + 4,
    minHeight: 76,
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textPrimary,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.danger,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
    marginTop: SPACING.xs,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelPressed: {
    backgroundColor: COLORS.borderSubtle,
  },
  cancelText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
  },
  savePressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  shareBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  saveText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
