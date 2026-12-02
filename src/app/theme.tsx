import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING, THEME_ORDER, THEMES } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

export default function ThemeScreen() {
  const { themeId, colors, setThemeId } = useTheme();

  const handleBack = () => {
    triggerSelectionHaptic();
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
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
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
              pressed && { backgroundColor: colors.primarySoft },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.titleBlock}>
            <Text style={[styles.eyebrow, { color: colors.gold }]}>SACRED PALETTE</Text>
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
                    backgroundColor: colors.surfaceElevated,
                    borderColor: isSelected ? colors.primary : colors.border,
                    borderWidth: isSelected ? 2 : 1,
                  },
                  pressed && { opacity: 0.9 },
                ]}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Select ${item.name} theme`}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.swatchGroup}>
                    <View
                      style={[
                        styles.swatchCircle,
                        {
                          backgroundColor: item.colors.background,
                          borderColor: item.colors.border,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.swatchCircle,
                        {
                          backgroundColor: item.colors.primary,
                          borderColor: item.colors.primary,
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.swatchCircle,
                        {
                          backgroundColor: item.colors.textPrimary,
                          borderColor: item.colors.textPrimary,
                        },
                      ]}
                    />
                  </View>

                  {isSelected ? (
                    <View
                      style={[
                        styles.activePill,
                        { backgroundColor: colors.primarySoft },
                      ]}
                    >
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={colors.primary}
                      />
                      <Text style={[styles.activePillText, { color: colors.primary }]}>
                        Active
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.themeName, { color: colors.textPrimary }]}>
                  {item.name}
                </Text>
                <Text style={[styles.themeSubtitle, { color: colors.textSecondary }]}>
                  {item.subtitle}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    </SafeAreaView>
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
    borderRadius: RADII.lg,
    padding: SPACING.md + 2,
    gap: 6,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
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
  },
});
