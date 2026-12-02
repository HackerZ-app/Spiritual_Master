import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';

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
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onUndo}
        disabled={!canUndo}
        style={({ pressed }) => [
          styles.button,
          !canUndo && styles.buttonDisabled,
          pressed && canUndo && styles.buttonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Undo last bead"
        accessibilityState={{ disabled: !canUndo }}
      >
        <Ionicons
          name="arrow-undo-outline"
          size={16}
          color={canUndo ? COLORS.textPrimary : COLORS.textMuted}
        />
        <Text style={[styles.buttonText, !canUndo && styles.buttonTextDisabled]}>
          -1 Undo
        </Text>
      </Pressable>

      <Pressable
        onPress={onResetPress}
        disabled={!canReset}
        style={({ pressed }) => [
          styles.button,
          !canReset && styles.buttonDisabled,
          pressed && canReset && styles.buttonPressed,
        ]}
        accessibilityRole="button"
        accessibilityLabel="Reset current round"
        accessibilityState={{ disabled: !canReset }}
      >
        <Ionicons
          name="refresh-outline"
          size={16}
          color={canReset ? COLORS.textSecondary : COLORS.textMuted}
        />
        <Text
          style={[
            styles.buttonText,
            styles.resetText,
            !canReset && styles.buttonTextDisabled,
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
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  buttonPressed: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.gold,
  },
  buttonDisabled: {
    opacity: 0.48,
  },
  buttonText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  resetText: {
    color: COLORS.textSecondary,
  },
  buttonTextDisabled: {
    color: COLORS.textMuted,
  },
});
