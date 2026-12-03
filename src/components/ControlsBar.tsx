import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';

interface ControlsBarProps {
  canUndo: boolean;
  canReset: boolean;
  onUndo: () => void;
  onResetPress: () => void;
}

export function ControlsBar({
  canUndo,
  canReset,
  onUndo,
  onResetPress,
}: ControlsBarProps) {
  const { colors } = useTheme();
  const hasCoolShadow = Boolean(colors.cardShadowColor);
  const pillBaseBg = hasCoolShadow ? colors.surfaceCard : colors.surface;
  const pillShadow = hasCoolShadow
    ? {
        shadowColor: colors.cardShadowColor,
        shadowOpacity: 0.16,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
      }
    : null;

  return (
    <View style={styles.container}>
      <Pressable
        onPress={onUndo}
        disabled={!canUndo}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor:
              pressed && canUndo ? colors.primarySoft : pillBaseBg,
            borderColor: pressed && canUndo ? colors.gold : colors.cardBorder,
          },
          pillShadow,
          !canUndo && styles.buttonDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Undo last bead"
        accessibilityState={{ disabled: !canUndo }}
      >
        <Ionicons
          name="arrow-undo-outline"
          size={16}
          color={canUndo ? colors.textPrimary : colors.textMuted}
        />
        <Text
          style={[
            styles.buttonText,
            { color: canUndo ? colors.textPrimary : colors.textMuted },
          ]}
        >
          -1 Undo
        </Text>
      </Pressable>

      <Pressable
        onPress={onResetPress}
        disabled={!canReset}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor:
              pressed && canReset ? colors.primarySoft : pillBaseBg,
            borderColor: pressed && canReset ? colors.gold : colors.cardBorder,
          },
          pillShadow,
          !canReset && styles.buttonDisabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Reset current round"
        accessibilityState={{ disabled: !canReset }}
      >
        <Ionicons
          name="refresh-outline"
          size={16}
          color={canReset ? colors.textSecondary : colors.textMuted}
        />
        <Text
          style={[
            styles.buttonText,
            { color: canReset ? colors.textSecondary : colors.textMuted },
          ]}
        >
          Reset Round
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    width: '100%',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minWidth: 128,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: RADII.full,
    borderWidth: 1,
  },
  buttonDisabled: {
    opacity: 0.48,
  },
  buttonText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
});
