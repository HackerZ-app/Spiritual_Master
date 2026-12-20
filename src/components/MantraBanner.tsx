import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAuth } from '@/hooks/useAuth';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

const INTRO_EXCEPTION_EMAIL = 'tarunkarma98@gmail.com';
const FLIP_DURATION_MS = 400;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const PANCHA_TATTVA_MANTRA =
  'Jaya sri-krishna-chaitanya\nprabhu nityananda,\nsri-adwaita gadadhara\nshrivasadi-gaura-bhakta-vrinda';

const HARE_KRISHNA_MAHAMANTRA =
  'Hare Krishna Hare Krishna\nKrishna Krishna Hare Hare\nHare Rama Hare Rama\nRama Rama Hare Hare';

interface MantraBannerProps {
  enableIntroMantra?: boolean;
}

export function MantraBanner({ enableIntroMantra = false }: MantraBannerProps) {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { currentBeads, completedRoundsToday, lastActiveDate } = useJapaStorage();

  const skipIntroMantra =
    user?.email?.trim().toLowerCase() === INTRO_EXCEPTION_EMAIL;
  const canFlip = enableIntroMantra && !skipIntroMantra;
  const hasCoolShadow = Boolean(colors.cardShadowColor);

  const [bannerState, setBannerState] = useState(() => ({
    showMahamantra: !canFlip || currentBeads > 0,
    prevBeads: currentBeads,
    prevRounds: completedRoundsToday,
    prevDate: lastActiveDate,
  }));

  if (bannerState.prevDate !== lastActiveDate) {
    const isFreshDayStart = completedRoundsToday === 0 && currentBeads === 0;
    setBannerState({
      showMahamantra: isFreshDayStart
        ? !canFlip
        : bannerState.showMahamantra || currentBeads > 0,
      prevBeads: currentBeads,
      prevRounds: completedRoundsToday,
      prevDate: lastActiveDate,
    });
  } else if (
    bannerState.prevBeads !== currentBeads ||
    bannerState.prevRounds !== completedRoundsToday
  ) {
    const startedFirstBead = bannerState.prevBeads === 0 && currentBeads > 0;
    setBannerState((prev) => ({
      ...prev,
      showMahamantra: startedFirstBead ? true : prev.showMahamantra,
      prevBeads: currentBeads,
      prevRounds: completedRoundsToday,
    }));
  }

  const effectiveShowMahamantra = !canFlip || bannerState.showMahamantra;

  const [flipAnim] = useState(
    () => new Animated.Value(effectiveShowMahamantra ? 1 : 0)
  );

  useEffect(() => {
    Animated.timing(flipAnim, {
      toValue: effectiveShowMahamantra ? 1 : 0,
      duration: FLIP_DURATION_MS,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [effectiveShowMahamantra, flipAnim]);

  const handlePress = () => {
    if (!canFlip) return;
    triggerSelectionHaptic();
    setBannerState((prev) => ({
      ...prev,
      showMahamantra: !prev.showMahamantra,
    }));
  };

  const frontRotateX = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 0.49, 0.5, 1],
    outputRange: [1, 1, 0, 0],
  });

  const backRotateX = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  });
  const backOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 0.51, 1],
    outputRange: [0, 0, 1, 1],
  });

  return (
    <Pressable
      onPress={handlePress}
      disabled={!canFlip}
      style={({ pressed }) => [
        styles.mantraCard,
        {
          backgroundColor: hasCoolShadow ? colors.surfaceCard : colors.surface,
          borderColor: hasCoolShadow ? colors.cardBorder : colors.borderSubtle,
          borderRadius: hasCoolShadow ? 20 : RADII.md,
        },
        hasCoolShadow && {
          shadowColor: colors.cardShadowColor,
          shadowOpacity: 0.18,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 8 },
          elevation: 4,
        },
        pressed && canFlip && { opacity: 0.92 },
      ]}
      accessibilityRole={canFlip ? 'button' : 'text'}
      accessibilityLabel={
        effectiveShowMahamantra
          ? HARE_KRISHNA_MAHAMANTRA
          : `${PANCHA_TATTVA_MANTRA}. Tap to switch to Hare Krishna Mahamantra.`
      }
    >
      <View style={styles.topDecorRow}>
        <View style={styles.sideSpacer} />
        <View style={styles.ornamentRow}>
          <View style={[styles.ornamentLine, { backgroundColor: colors.goldSoft }]} />
          <View style={[styles.ornamentDot, { backgroundColor: colors.gold }]} />
          <View style={[styles.ornamentLine, { backgroundColor: colors.goldSoft }]} />
        </View>
        <View style={styles.sideSpacer}>
          {canFlip ? (
            <Ionicons
              name="swap-vertical-outline"
              size={12}
              color={colors.textMuted}
              style={styles.flipHintIcon}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.flipStage}>
        {/* Front Face: Pancha-Tattva Starting Mantra */}
        <Animated.View
          pointerEvents={effectiveShowMahamantra ? 'none' : 'auto'}
          style={[
            styles.faceBox,
            {
              opacity: frontOpacity,
              transform: [{ perspective: 900 }, { rotateX: frontRotateX }],
            },
          ]}
        >
          <Text
            style={[styles.mantraText, { color: colors.textPrimary }]}
            numberOfLines={4}
            adjustsFontSizeToFit
            minimumFontScale={0.86}
          >
            {PANCHA_TATTVA_MANTRA}
          </Text>
        </Animated.View>

        {/* Back Face: Hare Krishna Mahamantra */}
        <Animated.View
          pointerEvents={effectiveShowMahamantra ? 'auto' : 'none'}
          style={[
            styles.faceBox,
            styles.faceOverlay,
            {
              opacity: backOpacity,
              transform: [{ perspective: 900 }, { rotateX: backRotateX }],
            },
          ]}
        >
          <Text
            style={[styles.mantraText, { color: colors.textPrimary }]}
            numberOfLines={4}
            adjustsFontSizeToFit
            minimumFontScale={0.86}
          >
            {HARE_KRISHNA_MAHAMANTRA}
          </Text>
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  mantraCard: {
    borderWidth: 1,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.md,
    alignItems: 'center',
  },
  topDecorRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  sideSpacer: {
    width: 20,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  ornamentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: 96,
  },
  ornamentLine: {
    flex: 1,
    height: 1,
  },
  ornamentDot: {
    width: 5,
    height: 5,
    borderRadius: RADII.full,
  },
  flipHintIcon: {
    opacity: 0.65,
  },
  flipStage: {
    width: '100%',
    minHeight: 92,
    justifyContent: 'center',
    position: 'relative',
  },
  faceBox: {
    width: '100%',
    minHeight: 92,
    justifyContent: 'center',
    alignItems: 'center',
    backfaceVisibility: 'hidden',
  },
  faceOverlay: {
    ...StyleSheet.absoluteFill,
  },
  mantraText: {
    fontFamily: FONTS.serifMedium,
    fontSize: 17,
    lineHeight: 23,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
});
