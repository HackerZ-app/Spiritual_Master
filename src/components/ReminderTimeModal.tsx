import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface ReminderTimeModalProps {
  visible: boolean;
  windowLabel: string;
  initialHour: number;
  initialMinute: number;
  onClose: () => void;
  onSave: (hour: number, minute: number) => void;
}

function to12Hour(hour24: number): { hour12: number; isPM: boolean } {
  const isPM = hour24 >= 12;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return { hour12, isPM };
}

function to24Hour(hour12: number, isPM: boolean): number {
  if (isPM) {
    return hour12 === 12 ? 12 : hour12 + 12;
  }
  return hour12 === 12 ? 0 : hour12;
}

function ReminderTimeModalContent({
  windowLabel,
  initialHour,
  initialMinute,
  onClose,
  onSave,
}: Omit<ReminderTimeModalProps, 'visible'>) {
  const initial12 = to12Hour(initialHour);
  const [hour12, setHour12] = useState(initial12.hour12);
  const [isPM, setIsPM] = useState(initial12.isPM);
  const [minute, setMinute] = useState(initialMinute);

  const stepHour = (delta: number) => {
    triggerSelectionHaptic();
    setHour12((prev) => {
      const next = ((prev - 1 + delta + 12) % 12) + 1;
      return next;
    });
  };

  const stepMinute = (delta: number) => {
    triggerSelectionHaptic();
    setMinute((prev) => (prev + delta + 60) % 60);
  };

  const togglePeriod = (nextPM: boolean) => {
    if (nextPM === isPM) return;
    triggerSelectionHaptic();
    setIsPM(nextPM);
  };

  const handleSave = () => {
    triggerSelectionHaptic();
    onSave(to24Hour(hour12, isPM), minute);
    onClose();
  };

  return (
    <Pressable style={styles.backdrop} onPress={onClose}>
      <Pressable style={styles.dialog} onPress={(e) => e.stopPropagation()}>
        <Text style={styles.title}>{windowLabel}</Text>
        <Text style={styles.subtitle}>Choose when you would like this gentle reminder.</Text>

        <View style={styles.pickerRow}>
          <View style={styles.stepperCol}>
            <Pressable
              onPress={() => stepHour(1)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityRole="button"
              accessibilityLabel="Increase hour"
            >
              <Ionicons name="chevron-up" size={20} color={COLORS.textPrimary} />
            </Pressable>
            <Text style={styles.timeDigit}>{String(hour12).padStart(2, '0')}</Text>
            <Pressable
              onPress={() => stepHour(-1)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityRole="button"
              accessibilityLabel="Decrease hour"
            >
              <Ionicons name="chevron-down" size={20} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <Text style={styles.colon}>:</Text>

          <View style={styles.stepperCol}>
            <Pressable
              onPress={() => stepMinute(5)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityRole="button"
              accessibilityLabel="Increase minutes by 5"
            >
              <Ionicons name="chevron-up" size={20} color={COLORS.textPrimary} />
            </Pressable>
            <Text style={styles.timeDigit}>{String(minute).padStart(2, '0')}</Text>
            <Pressable
              onPress={() => stepMinute(-5)}
              style={({ pressed }) => [styles.stepBtn, pressed && styles.stepBtnPressed]}
              accessibilityRole="button"
              accessibilityLabel="Decrease minutes by 5"
            >
              <Ionicons name="chevron-down" size={20} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.periodCol}>
            <Pressable
              onPress={() => togglePeriod(false)}
              style={[styles.periodBtn, !isPM && styles.periodBtnActive]}
              accessibilityRole="button"
              accessibilityLabel="AM"
            >
              <Text style={[styles.periodText, !isPM && styles.periodTextActive]}>AM</Text>
            </Pressable>
            <Pressable
              onPress={() => togglePeriod(true)}
              style={[styles.periodBtn, isPM && styles.periodBtnActive]}
              accessibilityRole="button"
              accessibilityLabel="PM"
            >
              <Text style={[styles.periodText, isPM && styles.periodTextActive]}>PM</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <Pressable
            onPress={onClose}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.cancelBtn,
              pressed && styles.cancelPressed,
            ]}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.actionBtn,
              styles.saveBtn,
              pressed && styles.savePressed,
            ]}
          >
            <Text style={styles.saveText}>Set Time</Text>
          </Pressable>
        </View>
      </Pressable>
    </Pressable>
  );
}

export function ReminderTimeModal(props: ReminderTimeModalProps) {
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      onRequestClose={props.onClose}
    >
      {props.visible ? (
        <ReminderTimeModalContent
          windowLabel={props.windowLabel}
          initialHour={props.initialHour}
          initialMinute={props.initialMinute}
          onClose={props.onClose}
          onSave={props.onSave}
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
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: SPACING.sm,
  },
  stepperCol: {
    alignItems: 'center',
    gap: 8,
  },
  stepBtn: {
    width: 44,
    height: 36,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  timeDigit: {
    fontFamily: FONTS.sansBold,
    fontSize: 32,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
    minWidth: 48,
    textAlign: 'center',
  },
  colon: {
    fontFamily: FONTS.sansBold,
    fontSize: 28,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  periodCol: {
    gap: 8,
    marginLeft: 4,
  },
  periodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  periodBtnActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.primary,
  },
  periodText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  periodTextActive: {
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm + 4,
    marginTop: SPACING.xs,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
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
  saveBtn: {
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
