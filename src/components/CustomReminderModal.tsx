import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface CustomReminderModalProps {
  visible: boolean;
  mode: 'create' | 'edit';
  modalTitle?: string;
  modalSubtitle?: string;
  labelFieldTitle?: string;
  noteFieldTitle?: string;
  requireNote?: boolean;
  initialLabel?: string;
  initialNote?: string;
  initialHour?: number;
  initialMinute?: number;
  onClose: () => void;
  onSave: (data: { label: string; note?: string; hour: number; minute: number }) => void;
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

function CustomReminderModalContent({
  mode,
  modalTitle,
  modalSubtitle,
  labelFieldTitle = 'Reminder Title',
  noteFieldTitle = 'Message',
  requireNote = false,
  initialLabel = '',
  initialNote = '',
  initialHour = 15,
  initialMinute = 0,
  onClose,
  onSave,
}: Omit<CustomReminderModalProps, 'visible'>) {
  const { colors } = useTheme();
  const initial12 = to12Hour(initialHour);

  const [label, setLabel] = useState(initialLabel);
  const [note, setNote] = useState(initialNote);
  const [hour12, setHour12] = useState(initial12.hour12);
  const [isPM, setIsPM] = useState(initial12.isPM);
  const [minute, setMinute] = useState(initialMinute);
  const [showLabelError, setShowLabelError] = useState(false);
  const [showNoteError, setShowNoteError] = useState(false);

  const stepHour = (delta: number) => {
    triggerSelectionHaptic();
    setHour12((prev) => ((prev - 1 + delta + 12) % 12) + 1);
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
    const trimmedLabel = label.trim();
    const trimmedNote = note.trim();
    if (!trimmedLabel) {
      setShowLabelError(true);
      return;
    }
    if (requireNote && !trimmedNote) {
      setShowNoteError(true);
      return;
    }

    triggerSelectionHaptic();
    onSave({
      label: trimmedLabel,
      note: trimmedNote.length > 0 ? trimmedNote : undefined,
      hour: to24Hour(hour12, isPM),
      minute,
    });
    onClose();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardRoot}
    >
      <Pressable
        style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        onPress={onClose}
      >
        <Pressable
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surfaceElevated,
              borderColor: colors.border,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.dialogContent}
          >
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {modalTitle ??
                (mode === 'create' ? 'New Custom Reminder' : 'Edit Reminder')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {modalSubtitle ??
                'Customize the reminder title, message, and daily notification time.'}
            </Text>

            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {labelFieldTitle}
              </Text>
              <TextInput
                value={label}
                onChangeText={(text) => {
                  setLabel(text);
                  if (showLabelError && text.trim().length > 0) {
                    setShowLabelError(false);
                  }
                }}
                placeholder="e.g., Lunch Break Japa"
                placeholderTextColor={colors.textMuted}
                maxLength={80}
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.surface,
                    borderColor: showLabelError ? colors.danger : colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                accessibilityLabel={labelFieldTitle}
              />
              {showLabelError ? (
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  Please enter a reminder title.
                </Text>
              ) : null}
            </View>

            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                Time
              </Text>
              <View style={styles.pickerRow}>
                <View style={styles.stepperCol}>
                  <Pressable
                    onPress={() => stepHour(1)}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      {
                        backgroundColor: pressed ? colors.primarySoft : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Increase hour"
                  >
                    <Ionicons name="chevron-up" size={18} color={colors.textPrimary} />
                  </Pressable>
                  <Text style={[styles.timeDigit, { color: colors.textPrimary }]}>
                    {String(hour12).padStart(2, '0')}
                  </Text>
                  <Pressable
                    onPress={() => stepHour(-1)}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      {
                        backgroundColor: pressed ? colors.primarySoft : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease hour"
                  >
                    <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
                  </Pressable>
                </View>

                <Text style={[styles.colon, { color: colors.textSecondary }]}>:</Text>

                <View style={styles.stepperCol}>
                  <Pressable
                    onPress={() => stepMinute(5)}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      {
                        backgroundColor: pressed ? colors.primarySoft : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Increase minutes by 5"
                  >
                    <Ionicons name="chevron-up" size={18} color={colors.textPrimary} />
                  </Pressable>
                  <Text style={[styles.timeDigit, { color: colors.textPrimary }]}>
                    {String(minute).padStart(2, '0')}
                  </Text>
                  <Pressable
                    onPress={() => stepMinute(-5)}
                    style={({ pressed }) => [
                      styles.stepBtn,
                      {
                        backgroundColor: pressed ? colors.primarySoft : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="Decrease minutes by 5"
                  >
                    <Ionicons name="chevron-down" size={18} color={colors.textPrimary} />
                  </Pressable>
                </View>

                <View style={styles.periodCol}>
                  <Pressable
                    onPress={() => togglePeriod(false)}
                    style={[
                      styles.periodBtn,
                      {
                        backgroundColor: !isPM ? colors.primarySoft : colors.surface,
                        borderColor: !isPM ? colors.primary : colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="AM"
                  >
                    <Text
                      style={[
                        styles.periodText,
                        { color: !isPM ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      AM
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => togglePeriod(true)}
                    style={[
                      styles.periodBtn,
                      {
                        backgroundColor: isPM ? colors.primarySoft : colors.surface,
                        borderColor: isPM ? colors.primary : colors.border,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel="PM"
                  >
                    <Text
                      style={[
                        styles.periodText,
                        { color: isPM ? colors.primary : colors.textSecondary },
                      ]}
                    >
                      PM
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>

            <View style={styles.fieldBlock}>
              <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
                {noteFieldTitle}
              </Text>
              <TextInput
                value={note}
                onChangeText={(text) => {
                  setNote(text);
                  if (showNoteError && text.trim().length > 0) {
                    setShowNoteError(false);
                  }
                }}
                placeholder="e.g., Chant 1 peaceful round right now"
                placeholderTextColor={colors.textMuted}
                maxLength={200}
                multiline
                style={[
                  styles.input,
                  styles.noteInput,
                  {
                    backgroundColor: colors.surface,
                    borderColor: showNoteError ? colors.danger : colors.border,
                    color: colors.textPrimary,
                  },
                ]}
                accessibilityLabel={noteFieldTitle}
              />
              {showNoteError ? (
                <Text style={[styles.errorText, { color: colors.danger }]}>
                  Please enter a reminder message.
                </Text>
              ) : null}
            </View>

            <View style={styles.actionsRow}>
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    backgroundColor: pressed ? colors.borderSubtle : colors.surface,
                    borderWidth: 1,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.cancelText, { color: colors.textSecondary }]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                style={({ pressed }) => [
                  styles.actionBtn,
                  {
                    backgroundColor: pressed ? colors.primaryAccent : colors.primary,
                  },
                ]}
              >
                <Text style={styles.saveText}>
                  {mode === 'create' ? 'Add Reminder' : 'Save Changes'}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </Pressable>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

export function CustomReminderModal(props: CustomReminderModalProps) {
  return (
    <Modal
      visible={props.visible}
      transparent
      animationType="fade"
      onRequestClose={props.onClose}
    >
      {props.visible ? (
        <CustomReminderModalContent
          mode={props.mode}
          modalTitle={props.modalTitle}
          modalSubtitle={props.modalSubtitle}
          labelFieldTitle={props.labelFieldTitle}
          noteFieldTitle={props.noteFieldTitle}
          requireNote={props.requireNote}
          initialLabel={props.initialLabel}
          initialNote={props.initialNote}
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
  keyboardRoot: {
    flex: 1,
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  dialog: {
    width: '100%',
    maxWidth: 380,
    maxHeight: '90%',
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.lg,
  },
  dialogContent: {
    gap: SPACING.md,
  },
  title: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  input: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    borderWidth: 1,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  noteInput: {
    minHeight: 68,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: FONTS.sansMedium,
    fontSize: 12,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  stepperCol: {
    alignItems: 'center',
    gap: 6,
  },
  stepBtn: {
    width: 42,
    height: 34,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeDigit: {
    fontFamily: FONTS.sansBold,
    fontSize: 28,
    fontVariant: ['tabular-nums'],
    minWidth: 44,
    textAlign: 'center',
  },
  colon: {
    fontFamily: FONTS.sansBold,
    fontSize: 24,
    marginBottom: 2,
  },
  periodCol: {
    gap: 8,
    marginLeft: 4,
  },
  periodBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.sm,
    borderWidth: 1,
    alignItems: 'center',
  },
  periodText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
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
  cancelText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  saveText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
