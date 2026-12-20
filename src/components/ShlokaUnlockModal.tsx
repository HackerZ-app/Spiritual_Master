import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ShlokaVerseBody,
  useShlokaActions,
} from '@/components/DailyShlokaCard';
import { ShlokaEntry } from '@/constants/dailyShlokas';
import { useDailyShloka } from '@/hooks/useDailyShloka';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

function ShlokaUnlockModalContent({
  shloka,
  onDismiss,
}: {
  shloka: ShlokaEntry;
  onDismiss: () => void;
}) {
  const { colors } = useTheme();
  const { isSharing, shareFeedback, handleShareToSangha } =
    useShlokaActions(shloka);

  const [scaleAnim] = useState(() => new Animated.Value(0.88));
  const [opacityAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    scaleAnim.setValue(0.88);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 150,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 220,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [opacityAnim, scaleAnim, shloka.id]);

  const handleClose = () => {
    if (isSharing) return;
    triggerSelectionHaptic();
    onDismiss();
  };

  return (
    <Pressable
      style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      onPress={handleClose}
    >
      <Animated.View
        style={[
          styles.dialogWrap,
          {
            opacity: opacityAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Pressable
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.goldSoft,
              shadowColor: colors.cardShadowColor ?? colors.textPrimary,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.dialogContent}
          >
            <View
              style={[
                styles.headerPill,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.goldSoft,
                },
              ]}
            >
              <Ionicons name="sparkles" size={13} color={colors.primary} />
              <Text style={[styles.headerPillText, { color: colors.primary }]}>
                Daily Goal Complete • Shloka Unlocked
              </Text>
            </View>

            <ShlokaVerseBody shloka={shloka} />

            {shareFeedback ? (
              <Text
                style={[
                  styles.feedbackText,
                  { color: shareFeedback.ok ? colors.success : colors.textSecondary },
                ]}
              >
                {shareFeedback.text}
              </Text>
            ) : null}

            <View style={styles.actionsCol}>
              <Pressable
                onPress={handleClose}
                disabled={isSharing}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  {
                    backgroundColor: pressed
                      ? colors.primaryAccent
                      : colors.primary,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Haribol! Continue"
              >
                <Text
                  style={[styles.primaryBtnText, { color: colors.textOnAccent }]}
                >
                  Haribol! Continue
                </Text>
              </Pressable>

              <Pressable
                onPress={() => void handleShareToSangha(onDismiss)}
                disabled={isSharing}
                style={({ pressed }) => [
                  styles.secondaryBtn,
                  {
                    backgroundColor: pressed
                      ? colors.primarySoft
                      : colors.surface,
                    borderColor: colors.goldSoft,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel="Share to Sangha"
              >
                {isSharing ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <>
                    <Ionicons
                      name="people-outline"
                      size={16}
                      color={colors.primary}
                    />
                    <Text
                      style={[
                        styles.secondaryBtnText,
                        { color: colors.primary },
                      ]}
                    >
                      Share to Sangha
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

export function ShlokaUnlockModal() {
  const { justUnlockedModalVisible, todayShloka, dismissUnlockModal } =
    useDailyShloka();

  return (
    <Modal
      visible={justUnlockedModalVisible}
      transparent
      animationType="none"
      onRequestClose={dismissUnlockModal}
    >
      {justUnlockedModalVisible ? (
        <ShlokaUnlockModalContent
          shloka={todayShloka}
          onDismiss={dismissUnlockModal}
        />
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  dialogWrap: {
    width: '100%',
    maxWidth: 390,
    maxHeight: '88%',
  },
  dialog: {
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.lg,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 12,
  },
  dialogContent: {
    alignItems: 'center',
    gap: 12,
  },
  headerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  headerPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11.5,
    letterSpacing: 0.2,
  },
  feedbackText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    textAlign: 'center',
  },
  actionsCol: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  primaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  secondaryBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
});
