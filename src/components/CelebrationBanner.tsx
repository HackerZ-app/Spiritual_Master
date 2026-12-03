import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

interface CelebrationBannerProps {
  visible: boolean;
  completedRounds: number;
  onDismiss: () => void;
  onShare?: () => void;
}

export function CelebrationBanner({
  visible,
  completedRounds,
  onDismiss,
  onShare,
}: CelebrationBannerProps) {
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(-10));

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 240,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          friction: 8,
          tension: 140,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(translateY, {
          toValue: -10,
          duration: 200,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [opacity, translateY, visible]);

  if (!visible) {
    return null;
  }

  const message =
    completedRounds === 1
      ? 'Haribol! 1 Round Completed'
      : `Haribol! ${completedRounds} Rounds Completed`;

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={onDismiss}
        style={styles.banner}
        accessibilityRole="alert"
        accessibilityLabel={message}
      >
        <View style={styles.iconCircle}>
          <Ionicons name="sparkles" size={16} color={COLORS.primary} />
        </View>
        <Text style={styles.text}>{message}</Text>
        {onShare ? (
          <Pressable
            onPress={onShare}
            hitSlop={6}
            style={styles.sharePill}
            accessibilityRole="button"
            accessibilityLabel="Share progress with Sangha"
          >
            <Text style={styles.sharePillText}>Share</Text>
          </Pressable>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    right: SPACING.md,
    alignItems: 'center',
    zIndex: 20,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1.5,
    borderColor: COLORS.gold,
    borderRadius: RADII.full,
    paddingVertical: 10,
    paddingHorizontal: 18,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 14,
    elevation: 8,
  },
  iconCircle: {
    width: 26,
    height: 26,
    borderRadius: RADII.full,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 17,
    color: COLORS.textPrimary,
  },
  sharePill: {
    marginLeft: 4,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  sharePillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    color: COLORS.primary,
  },
});
