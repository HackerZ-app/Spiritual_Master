import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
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
import Svg, { Circle } from 'react-native-svg';

import {
  ShlokaVerseBody,
  useShlokaActions,
} from '@/components/DailyShlokaCard';
import { ShlokaEntry } from '@/constants/dailyShlokas';
import { useDailyShloka } from '@/hooks/useDailyShloka';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

const AUTO_CLOSE_SECONDS = 45;
const RING_SIZE = 38;
const RING_STROKE = 3;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

function CountdownRing({
  secondsLeft,
  trackColor,
  progressColor,
  textColor,
  onPress,
}: {
  secondsLeft: number;
  trackColor: string;
  progressColor: string;
  textColor: string;
  onPress: () => void;
}) {
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const startMs = Date.now();
    const totalMs = AUTO_CLOSE_SECONDS * 1000;
    let rafId = 0;

    const tick = () => {
      const elapsed = Date.now() - startMs;
      const next = Math.max(0, 1 - elapsed / totalMs);
      setProgress(next);
      if (next > 0) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);

  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.countdownBtn,
        pressed && { opacity: 0.75 },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Close modal. Auto-closing in ${secondsLeft} seconds.`}
    >
      <Svg width={RING_SIZE} height={RING_SIZE} style={styles.ringSvg} pointerEvents="none">
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          stroke={trackColor}
          strokeWidth={RING_STROKE}
          fill="none"
        />
        <Circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          stroke={progressColor}
          strokeWidth={RING_STROKE}
          strokeDasharray={`${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
          fill="none"
        />
      </Svg>
      <Text style={[styles.countdownText, { color: textColor }]}>
        {secondsLeft}
      </Text>
    </Pressable>
  );
}

function ShlokaUnlockModalContent({
  shloka,
  onDismiss,
}: {
  shloka: ShlokaEntry;
  onDismiss: () => void;
}) {
  const { colors } = useTheme();
  const {
    isSharing,
    copied,
    shareFeedback,
    handleCopyVerse,
    handleShareToSangha,
  } = useShlokaActions(shloka);

  const [secondsLeft, setSecondsLeft] = useState(AUTO_CLOSE_SECONDS);
  const [scaleAnim] = useState(() => new Animated.Value(0.88));
  const [opacityAnim] = useState(() => new Animated.Value(0));

  const onDismissRef = useRef(onDismiss);

  useEffect(() => {
    onDismissRef.current = onDismiss;
  }, [onDismiss]);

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

  useEffect(() => {
    let remaining = AUTO_CLOSE_SECONDS;
    const intervalId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        clearInterval(intervalId);
        setSecondsLeft(0);
        onDismissRef.current();
      } else {
        setSecondsLeft(remaining);
      }
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [shloka.id]);

  const handleClose = () => {
    if (isSharing) return;
    triggerSelectionHaptic();
    onDismiss();
  };

  return (
    <Pressable
      style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      onPress={handleClose}
      accessibilityLabel="Dismiss Daily Shloka modal"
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
          <View style={styles.topHeaderRow}>
            <View
              style={[
                styles.headerPill,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.goldSoft,
                },
              ]}
            >
              <Ionicons name="sparkles" size={12} color={colors.primary} />
              <Text
                style={[styles.headerPillText, { color: colors.primary }]}
                numberOfLines={1}
              >
                Daily Goal Complete • Shloka Unlocked
              </Text>
            </View>

            <CountdownRing
              secondsLeft={secondsLeft}
              trackColor={colors.ringTrack}
              progressColor={colors.primary}
              textColor={colors.textPrimary}
              onPress={handleClose}
            />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.dialogContent}
          >
            <ShlokaVerseBody shloka={shloka} />

            {shareFeedback ? (
              <Text
                style={[
                  styles.feedbackText,
                  {
                    color: shareFeedback.ok
                      ? colors.success
                      : colors.textSecondary,
                  },
                ]}
              >
                {shareFeedback.text}
              </Text>
            ) : null}

            <View style={styles.actionsCol}>
              <View style={styles.secondaryRow}>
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
                        size={15}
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

                <Pressable
                  onPress={() => void handleCopyVerse()}
                  disabled={isSharing}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    {
                      backgroundColor: pressed
                        ? colors.primarySoft
                        : colors.surface,
                      borderColor: copied ? colors.success : colors.border,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Copy Verse"
                >
                  <Ionicons
                    name={copied ? 'checkmark-circle-outline' : 'copy-outline'}
                    size={15}
                    color={copied ? colors.success : colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.secondaryBtnText,
                      { color: copied ? colors.success : colors.textPrimary },
                    ]}
                  >
                    {copied ? 'Copied ✓' : 'Copy Verse'}
                  </Text>
                </Pressable>
              </View>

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
    maxWidth: 396,
    maxHeight: '88%',
  },
  dialog: {
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    padding: SPACING.lg,
    gap: 12,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 20,
    elevation: 12,
  },
  topHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  headerPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    letterSpacing: 0.15,
    flexShrink: 1,
  },
  countdownBtn: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    flexShrink: 0,
  },
  ringSvg: {
    position: 'absolute',
  },
  countdownText: {
    fontFamily: FONTS.sansBold,
    fontSize: 11.5,
    fontVariant: ['tabular-nums'],
  },
  dialogContent: {
    alignItems: 'center',
    gap: 12,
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
  secondaryRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: RADII.md,
  },
  secondaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12.5,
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
});
