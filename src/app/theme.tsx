import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedScreenBackground } from '@/components/ThemedScreenBackground';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING, THEME_ORDER, THEMES } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

export default function ThemeScreen() {
  const { themeId, colors, setThemeId } = useTheme();
  const hasCoolShadow = Boolean(colors.cardShadowColor);

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <ThemedScreenBackground>
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'bottom', 'left', 'right']}
      >
        <View style={styles.container}>
          <View style={styles.topBar}>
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
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
            </Pressable>

            <View style={styles.titleBlock}>
              <Text style={[styles.eyebrow, { color: colors.gold }]}>
                SACRED PALETTE
              </Text>
              <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
                Appearance
              </Text>
            </View>

            <View style={styles.topBarSpacer} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <Text style={[styles.introText, { color: colors.textSecondary }]}>
              Choose a devotional atmosphere for your daily Japa meditation.
            </Text>

            {THEME_ORDER.map((id) => {
              const item = THEMES[id];
              const isSelected = themeId === id;

              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    triggerSelectionHaptic();
                    setThemeId(id);
                  }}
                  style={({ pressed }) => [
                    styles.themeCard,
                    {
                      backgroundColor: colors.surfaceCard,
                      borderColor: isSelected ? colors.primary : colors.cardBorder,
                      borderWidth: isSelected ? 2 : 1,
                    },
                    hasCoolShadow && {
                      shadowColor: colors.cardShadowColor,
                      shadowOpacity: 0.18,
                      shadowRadius: 12,
                      shadowOffset: { width: 0, height: 8 },
                      elevation: 4,
                    },
                    pressed && { opacity: 0.9 },
                  ]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`Select ${item.name} theme`}
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.swatchGroup}>
                      {item.previewSwatches.map((hex, idx) => (
                        <View
                          key={`${item.id}_swatch_${idx}`}
                          style={[
                            styles.swatchCircle,
                            {
                              backgroundColor: hex,
                              borderColor: item.colors.cardBorder,
                            },
                          ]}
                        />
                      ))}
                    </View>

                    <View style={styles.cardBadgeRow}>
                      {id === 'tulsi_mala_3d' ? (
                        <View
                          style={[
                            styles.featureBadge,
                            {
                              backgroundColor: 'rgba(184, 83, 28, 0.14)',
                              borderColor: 'rgba(184, 83, 28, 0.35)',
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.featureBadgeText,
                              { color: item.colors.accentSecondary },
                            ]}
                          >
                            3D Realistic Mala
                          </Text>
                        </View>
                      ) : null}

                      {isSelected ? (
                        <View
                          style={[
                            styles.activePill,
                            {
                              backgroundColor:
                                id === 'tulsi-sky'
                                  ? colors.accentPrimary
                                  : colors.primarySoft,
                            },
                          ]}
                        >
                          <Ionicons
                            name="checkmark-circle"
                            size={14}
                            color={
                              id === 'tulsi-sky'
                                ? colors.textOnAccent
                                : colors.primary
                            }
                          />
                          <Text
                            style={[
                              styles.activePillText,
                              {
                                color:
                                  id === 'tulsi-sky'
                                    ? colors.textOnAccent
                                    : colors.primary,
                              },
                            ]}
                          >
                            Active
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  </View>

                  <Text style={[styles.themeName, { color: colors.textPrimary }]}>
                    {item.name}
                  </Text>
                  <Text style={[styles.themeSubtitle, { color: colors.textSecondary }]}>
                    {item.subtitle}
                  </Text>

                  {/* Live Mini Tactile Preview Strip */}
                  <View
                    style={[
                      styles.miniPreviewWrap,
                      { borderColor: item.colors.cardBorder },
                    ]}
                  >
                    {item.bgGradient ? (
                      <LinearGradient
                        colors={item.bgGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.miniPreviewInner}
                      >
                        <View
                          style={[
                            styles.miniCardPill,
                            {
                              backgroundColor: item.colors.surfaceCard,
                              borderColor: item.colors.cardBorder,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.miniBeadDot,
                              {
                                backgroundColor: item.beadGradient
                                  ? item.beadGradient[1]
                                  : item.colors.surfaceElevated,
                                borderColor: item.colors.ringProgress,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.miniCardText,
                              { color: item.colors.textPrimary },
                            ]}
                          >
                            108 Beads
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.miniSakshiBadge,
                            { backgroundColor: item.colors.accentPrimary },
                          ]}
                        >
                          <Text
                            style={[
                              styles.miniSakshiText,
                              { color: item.colors.textOnAccent },
                            ]}
                          >
                            4 Rounds
                          </Text>
                        </View>
                      </LinearGradient>
                    ) : id === 'tulsi_mala_3d' ? (
                      <View
                        style={[
                          styles.miniPreviewInner,
                          { backgroundColor: item.colors.background },
                        ]}
                      >
                        <View style={styles.malaMiniStrand}>
                          <View
                            style={[
                              styles.malaMiniCord,
                              { backgroundColor: '#DFD0B5' },
                            ]}
                          />
                          <View
                            style={[
                              styles.malaMiniBeadSm,
                              {
                                backgroundColor: '#B57B45',
                                borderColor: '#6E421B',
                              },
                            ]}
                          />
                          <View
                            style={[
                              styles.malaMiniKnot,
                              { backgroundColor: '#EBD2AA' },
                            ]}
                          />
                          <View
                            style={[
                              styles.malaMiniBeadLg,
                              {
                                backgroundColor: '#C88B4B',
                                borderColor: '#6E421B',
                              },
                            ]}
                          >
                            <View style={styles.malaMiniSpecular} />
                          </View>
                          <View
                            style={[
                              styles.malaMiniKnot,
                              { backgroundColor: '#EBD2AA' },
                            ]}
                          />
                          <View
                            style={[
                              styles.malaMiniBeadSm,
                              {
                                backgroundColor: '#8C5A2B',
                                borderColor: '#4D2C12',
                              },
                            ]}
                          />
                          <View
                            style={[
                              styles.malaMiniTassel,
                              { backgroundColor: item.colors.accentSecondary },
                            ]}
                          />
                        </View>

                        <View
                          style={[
                            styles.miniSakshiBadge,
                            { backgroundColor: item.colors.accentPrimary },
                          ]}
                        >
                          <Text
                            style={[
                              styles.miniSakshiText,
                              { color: item.colors.textOnAccent },
                            ]}
                          >
                            108 Beads
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <View
                        style={[
                          styles.miniPreviewInner,
                          { backgroundColor: item.colors.background },
                        ]}
                      >
                        <View
                          style={[
                            styles.miniCardPill,
                            {
                              backgroundColor: item.colors.surfaceCard,
                              borderColor: item.colors.cardBorder,
                            },
                          ]}
                        >
                          <View
                            style={[
                              styles.miniBeadDot,
                              {
                                backgroundColor: item.colors.primarySoft,
                                borderColor: item.colors.primary,
                              },
                            ]}
                          />
                          <Text
                            style={[
                              styles.miniCardText,
                              { color: item.colors.textPrimary },
                            ]}
                          >
                            108 Beads
                          </Text>
                        </View>

                        <View
                          style={[
                            styles.miniSakshiBadge,
                            { backgroundColor: item.colors.accentPrimary },
                          ]}
                        >
                          <Text
                            style={[
                              styles.miniSakshiText,
                              { color: item.colors.textOnAccent },
                            ]}
                          >
                            4 Rounds
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
  },
  screenTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
  },
  topBarSpacer: {
    width: 40,
  },
  scrollContent: {
    gap: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  introText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
  },
  themeCard: {
    borderRadius: 20,
    padding: SPACING.md + 2,
    gap: 8,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 2,
  },
  cardBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  featureBadge: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: RADII.full,
  },
  featureBadgeText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  swatchGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  swatchCircle: {
    width: 24,
    height: 24,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  activePillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
  },
  themeName: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 22,
  },
  themeSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 18,
  },
  miniPreviewWrap: {
    marginTop: 4,
    borderRadius: RADII.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  miniPreviewInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  miniCardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  miniBeadDot: {
    width: 16,
    height: 16,
    borderRadius: RADII.full,
    borderWidth: 2,
  },
  miniCardText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  miniSakshiBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.full,
  },
  miniSakshiText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
  malaMiniStrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    position: 'relative',
    paddingVertical: 2,
  },
  malaMiniCord: {
    position: 'absolute',
    left: 6,
    right: 10,
    height: 2,
  },
  malaMiniBeadSm: {
    width: 14,
    height: 14,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  malaMiniBeadLg: {
    width: 19,
    height: 19,
    borderRadius: RADII.full,
    borderWidth: 1,
    position: 'relative',
  },
  malaMiniSpecular: {
    position: 'absolute',
    top: 3,
    left: 3,
    width: 5,
    height: 5,
    borderRadius: RADII.full,
    backgroundColor: 'rgba(255, 250, 238, 0.72)',
  },
  malaMiniKnot: {
    width: 5,
    height: 5,
    borderRadius: RADII.full,
  },
  malaMiniTassel: {
    width: 8,
    height: 10,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
  },
});
