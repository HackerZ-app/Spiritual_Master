import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { MAX_DAILY_GOAL, MIN_DAILY_GOAL } from '@/types/japa';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface GoalModalProps {
  visible: boolean;
  currentGoal: number;
  onClose: () => void;
  onSave: (goal: number) => void;
}

const GOAL_PRESETS = [4, 8, 12, 16];

function GoalModalContent({
  currentGoal,
  onClose,
  onSave,
}: Omit<GoalModalProps, 'visible'>) {
  const [draftGoal, setDraftGoal] = useState(currentGoal);

  const adjustGoal = (delta: number) => {
    triggerSelectionHaptic();
    setDraftGoal((prev) =>
      Math.min(MAX_DAILY_GOAL, Math.max(MIN_DAILY_GOAL, prev + delta))
    );
  };

  const selectPreset = (preset: number) => {
    triggerSelectionHaptic();
    setDraftGoal(preset);
  };

  const handleSave = () => {
    triggerSelectionHaptic();
    onSave(draftGoal);
    onClose();
  };

  return (
    <Pressable style={styles.backdrop} onPress={onClose}>
      <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
        <Text style={styles.title}>Daily Japa Goal</Text>
        <Text style={styles.subtitle}>
          Set your daily round commitment (108 beads per round).
        </Text>

        <View style={styles.stepperRow}>
          <Pressable
            onPress={() => adjustGoal(-1)}
            disabled={draftGoal <= MIN_DAILY_GOAL}
            style={({ pressed }) => [
              styles.stepperButton,
              draftGoal <= MIN_DAILY_GOAL && styles.stepperDisabled,
              pressed && styles.stepperPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Decrease daily goal"
          >
            <Ionicons name="remove" size={20} color={COLORS.textPrimary} />
          </Pressable>

          <View style={styles.valueContainer}>
            <Text style={styles.valueText}>{draftGoal}</Text>
            <Text style={styles.valueUnit}>
              {draftGoal === 1 ? 'Round' : 'Rounds'}
            </Text>
          </View>

          <Pressable
            onPress={() => adjustGoal(1)}
            disabled={draftGoal >= MAX_DAILY_GOAL}
            style={({ pressed }) => [
              styles.stepperButton,
              draftGoal >= MAX_DAILY_GOAL && styles.stepperDisabled,
              pressed && styles.stepperPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Increase daily goal"
          >
            <Ionicons name="add" size={20} color={COLORS.textPrimary} />
          </Pressable>
        </View>

        <View style={styles.presetsRow}>
          {GOAL_PRESETS.map((preset) => {
            const isSelected = draftGoal === preset;
            return (
              <Pressable
                key={preset}
                onPress={() => selectPreset(preset)}
                style={[
                  styles.presetChip,
                  isSelected && styles.presetChipSelected,
                ]}
                accessibilityRole="button"
                accessibilityLabel={`Set goal to ${preset} rounds`}
              >
                <Text
                  style={[
                    styles.presetText,
                    isSelected && styles.presetTextSelected,
                  ]}
                >
                  {preset}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.actionButton,
              styles.cancelButton,
              pressed && styles.cancelPressed,
            ]}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.actionButton,
              styles.saveButton,
              pressed && styles.savePressed,
            ]}
          >
            <Text style={styles.saveText}>Save Goal</Text>
          </Pressable>
        </View>
      </Pressable>
    </Pressable>
  );
}

export function GoalModal({
  visible,
  currentGoal,
  onClose,
  onSave,
}: GoalModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      {visible ? (
        <GoalModalContent
          currentGoal={currentGoal}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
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
    maxWidth: 360,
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
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  stepperButton: {
    width: 44,
    height: 44,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  stepperDisabled: {
    opacity: 0.4,
  },
  valueContainer: {
    minWidth: 88,
    alignItems: 'center',
  },
  valueText: {
    fontFamily: FONTS.sansBold,
    fontSize: 34,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  valueUnit: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  presetsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipSelected: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  presetText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  presetTextSelected: {
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
    marginTop: SPACING.xs,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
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
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  savePressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  saveText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
