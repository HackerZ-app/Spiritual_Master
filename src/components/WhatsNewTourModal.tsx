import { Ionicons } from '@expo/vector-icons';
import { Href, router } from 'expo-router';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

import { WhatsNewRelease, WhatsNewSlide } from '@/constants/whatsNew';
import { useWhatsNewTour } from '@/hooks/useWhatsNewTour';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

const USE_NATIVE_DRIVER = Platform.OS !== 'web';
const CARD_PADDING_H = SPACING.lg;
const MAX_DIALOG_WIDTH = 392;

function WhatsNewTourModalContent({
  release,
  onDismiss,
}: {
  release: WhatsNewRelease;
  onDismiss: () => void;
}) {
  const { colors } = useTheme();
  const { width: windowWidth } = useWindowDimensions();

  const dialogWidth = Math.min(
    MAX_DIALOG_WIDTH,
    Math.max(280, windowWidth - SPACING.lg * 2)
  );
  // Subtract card horizontal padding + 1.5px border on each side
  const slideWidth = Math.max(220, dialogWidth - CARD_PADDING_H * 2 - 3);

  const [scaleAnim] = useState(() => new Animated.Value(0.9));
  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [currentIndex, setCurrentIndex] = useState(0);

  const flatListRef = useRef<FlatList<WhatsNewSlide> | null>(null);
  const programmaticTargetRef = useRef<number | null>(null);

  const totalSlides = release.slides.length;
  const isLastSlide = currentIndex >= totalSlides - 1;

  useEffect(() => {
    scaleAnim.setValue(0.9);
    opacityAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 145,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 210,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [opacityAnim, scaleAnim]);

  const handleDismiss = useCallback(() => {
    triggerSelectionHaptic();
    onDismiss();
  }, [onDismiss]);

  const goToSlide = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, targetIndex));
      triggerSelectionHaptic();
      programmaticTargetRef.current = clamped;
      setCurrentIndex(clamped);
      flatListRef.current?.scrollToOffset({
        offset: clamped * slideWidth,
        animated: true,
      });
    },
    [slideWidth, totalSlides]
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (slideWidth <= 0) return;
      const offsetX = event.nativeEvent.contentOffset.x;

      if (programmaticTargetRef.current !== null) {
        const expectedOffset = programmaticTargetRef.current * slideWidth;
        if (Math.abs(offsetX - expectedOffset) < 2) {
          programmaticTargetRef.current = null;
        }
        return;
      }

      const nextIndex = Math.max(
        0,
        Math.min(totalSlides - 1, Math.round(offsetX / slideWidth))
      );
      setCurrentIndex((prev) => (prev !== nextIndex ? nextIndex : prev));
    },
    [slideWidth, totalSlides]
  );

  const handleMomentumScrollEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      programmaticTargetRef.current = null;
      if (slideWidth <= 0) return;
      const offsetX = event.nativeEvent.contentOffset.x;
      const nextIndex = Math.max(
        0,
        Math.min(totalSlides - 1, Math.round(offsetX / slideWidth))
      );
      setCurrentIndex(nextIndex);
    },
    [slideWidth, totalSlides]
  );

  const handleCtaPress = useCallback(
    (route: string) => {
      triggerSelectionHaptic();
      onDismiss();
      router.push(route as Href);
    },
    [onDismiss]
  );

  const handlePrimaryPress = () => {
    if (isLastSlide) {
      handleDismiss();
    } else {
      goToSlide(currentIndex + 1);
    }
  };

  const renderSlide = ({ item }: { item: WhatsNewSlide }) => (
    <View style={[styles.slideItem, { width: slideWidth }]}>
      <View
        style={[
          styles.iconOuterRing,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.goldSoft,
          },
        ]}
      >
        <View
          style={[
            styles.iconInnerMedallion,
            {
              backgroundColor: colors.surfaceCard,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Ionicons name={item.icon} size={30} color={colors.primary} />
        </View>
      </View>

      {item.badge ? (
        <View
          style={[
            styles.slideBadgePill,
            {
              backgroundColor: colors.goldSoft,
              borderColor: colors.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.slideBadgeText, { color: colors.gold }]}>
            {item.badge}
          </Text>
        </View>
      ) : null}

      <Text style={[styles.slideTitle, { color: colors.textPrimary }]}>
        {item.title}
      </Text>

      <Text style={[styles.slideDesc, { color: colors.textSecondary }]}>
        {item.description}
      </Text>

      {item.ctaLabel && item.ctaRoute ? (
        <Pressable
          onPress={() => handleCtaPress(item.ctaRoute!)}
          style={({ pressed }) => [
            styles.ctaPill,
            {
              backgroundColor: pressed
                ? colors.primarySoft
                : colors.surfaceCard,
              borderColor: colors.goldSoft,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={item.ctaLabel}
        >
          <Text style={[styles.ctaPillText, { color: colors.primary }]}>
            {item.ctaLabel}
          </Text>
          <Ionicons name="arrow-forward" size={14} color={colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );

  return (
    <Pressable
      style={[styles.backdrop, { backgroundColor: colors.overlay }]}
      onPress={handleDismiss}
      accessibilityRole="button"
      accessibilityLabel="Dismiss What's New tour"
    >
      <Animated.View
        style={[
          styles.dialogWrap,
          {
            width: dialogWidth,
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
          {/* Header Row: Version Pill + Skip */}
          <View style={styles.headerRow}>
            <View
              style={[
                styles.versionPill,
                {
                  backgroundColor: colors.primarySoft,
                  borderColor: colors.goldSoft,
                },
              ]}
            >
              <Ionicons name="sparkles" size={12} color={colors.primary} />
              <Text style={[styles.versionPillText, { color: colors.primary }]}>
                {"WHAT'S NEW • "}
                {release.versionLabel}
              </Text>
            </View>

            <Pressable
              onPress={handleDismiss}
              hitSlop={8}
              style={({ pressed }) => [
                styles.skipBtn,
                pressed && { opacity: 0.7 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Skip tour"
            >
              <Text style={[styles.skipText, { color: colors.textMuted }]}>
                Skip
              </Text>
            </Pressable>
          </View>

          {/* Horizontal Stepped Slides */}
          <View style={[styles.carouselViewport, { width: slideWidth }]}>
            <FlatList
              ref={flatListRef}
              data={release.slides}
              keyExtractor={(item) => item.id}
              renderItem={renderSlide}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              bounces={false}
              decelerationRate="fast"
              scrollEventThrottle={16}
              onScroll={handleScroll}
              onMomentumScrollEnd={handleMomentumScrollEnd}
              getItemLayout={(_, index) => ({
                length: slideWidth,
                offset: slideWidth * index,
                index,
              })}
            />
          </View>

          {/* Footer Row: Progress Dots + Back / Next */}
          <View
            style={[styles.footerRow, { borderTopColor: colors.borderHairline }]}
          >
            <View style={styles.dotsRow}>
              {release.slides.map((slide, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <Pressable
                    key={slide.id}
                    onPress={() => goToSlide(idx)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={`Go to highlight ${idx + 1} of ${totalSlides}`}
                  >
                    <View
                      style={[
                        styles.dot,
                        {
                          width: isActive ? 20 : 7,
                          backgroundColor: isActive
                            ? colors.primary
                            : colors.border,
                        },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.navButtonsRow}>
              {currentIndex > 0 ? (
                <Pressable
                  onPress={() => goToSlide(currentIndex - 1)}
                  style={({ pressed }) => [
                    styles.backBtn,
                    {
                      backgroundColor: pressed
                        ? colors.surfacePressed
                        : colors.surfaceCard,
                      borderColor: colors.border,
                    },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Previous highlight"
                >
                  <Text
                    style={[styles.backBtnText, { color: colors.textSecondary }]}
                  >
                    Back
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={handlePrimaryPress}
                style={({ pressed }) => [
                  styles.nextBtn,
                  {
                    backgroundColor: pressed
                      ? colors.primaryAccent
                      : colors.primary,
                  },
                ]}
                accessibilityRole="button"
                accessibilityLabel={isLastSlide ? 'Haribol! Start' : 'Next'}
              >
                <Text
                  style={[styles.nextBtnText, { color: colors.textOnAccent }]}
                >
                  {isLastSlide ? 'Haribol! Start' : 'Next'}
                </Text>
                {!isLastSlide ? (
                  <Ionicons
                    name="chevron-forward"
                    size={15}
                    color={colors.textOnAccent}
                  />
                ) : null}
              </Pressable>
            </View>
          </View>
        </Pressable>
      </Animated.View>
    </Pressable>
  );
}

export function WhatsNewTourModal() {
  const { visible, release, dismissTour } = useWhatsNewTour();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={dismissTour}
    >
      {visible ? (
        <WhatsNewTourModalContent release={release} onDismiss={dismissTour} />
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
    alignSelf: 'center',
  },
  dialog: {
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    paddingHorizontal: CARD_PADDING_H,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.22,
    shadowRadius: 22,
    elevation: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  versionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  versionPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  skipBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  skipText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  carouselViewport: {
    overflow: 'hidden',
  },
  slideItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    minHeight: 240,
  },
  iconOuterRing: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  iconInnerMedallion: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slideBadgePill: {
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginBottom: 8,
  },
  slideBadgeText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  slideTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 23,
    lineHeight: 28,
    textAlign: 'center',
    marginBottom: 8,
  },
  slideDesc: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: SPACING.xs,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: SPACING.md,
  },
  ctaPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    paddingTop: SPACING.md,
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    height: 7,
    borderRadius: RADII.full,
  },
  navButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  backBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  nextBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderRadius: RADII.md,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  nextBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
});
