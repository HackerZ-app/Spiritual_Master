import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { triggerSelectionHaptic } from '@/utils/haptics';
import { CompletionVoice, speakRoundCompletion } from '@/utils/speech';

interface CompletionVoiceSelectorProps {
  compact?: boolean;
}

const VOICE_OPTIONS: { id: CompletionVoice; label: string }[] = [
  { id: 'haribol', label: 'Haribol' },
  { id: 'gauranga', label: 'Gauranga' },
];

export function CompletionVoiceSelector({
  compact = false,
}: CompletionVoiceSelectorProps) {
  const { colors } = useTheme();
  const { completionVoice, setCompletionVoice, isVoiceMuted } = useVoiceSettings();

  const handleSelectVoice = (voice: CompletionVoice) => {
    triggerSelectionHaptic();
    setCompletionVoice(voice);
    speakRoundCompletion(voice).catch(() => {});
  };

  const handlePreview = () => {
    triggerSelectionHaptic();
    speakRoundCompletion(completionVoice).catch(() => {});
  };

  return (
    <View
      style={[
        styles.card,
        compact ? styles.cardCompact : styles.cardRegular,
        {
          backgroundColor: compact ? colors.surface : colors.surfaceCard,
          borderColor: compact ? colors.borderSubtle : colors.cardBorder,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Ionicons name="sparkles-outline" size={14} color={colors.primary} />
          <Text
            style={[
              styles.title,
              compact && styles.titleCompact,
              { color: colors.textPrimary },
            ]}
          >
            Completion Voice
          </Text>
        </View>

        <Pressable
          onPress={handlePreview}
          hitSlop={6}
          style={({ pressed }) => [
            styles.previewBtn,
            {
              backgroundColor: pressed ? colors.goldSoft : colors.primarySoft,
              borderColor: colors.goldSoft,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Preview ${completionVoice} round completion voice`}
        >
          <Ionicons name="volume-high-outline" size={13} color={colors.primary} />
          <Text style={[styles.previewText, { color: colors.primary }]}>Preview</Text>
        </Pressable>
      </View>

      {!compact ? (
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isVoiceMuted
            ? 'Voice cues are currently muted (enable Voice Cues in Settings for automatic round audio).'
            : 'Spoken warmly when you complete bead 108.'}
        </Text>
      ) : null}

      <View
        style={[
          styles.segmentedTrack,
          {
            backgroundColor: compact ? colors.surfaceElevated : colors.surfaceRecessed,
            borderColor: colors.borderHairline,
          },
        ]}
      >
        {VOICE_OPTIONS.map((option) => {
          const isSelected = completionVoice === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => handleSelectVoice(option.id)}
              style={({ pressed }) => [
                styles.segmentBtn,
                compact && styles.segmentBtnCompact,
                isSelected && {
                  backgroundColor: colors.accentPrimary,
                },
                !isSelected && pressed && { backgroundColor: colors.primarySoft },
              ]}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Set round completion voice to ${option.label}`}
            >
              <Text
                style={[
                  styles.segmentText,
                  compact && styles.segmentTextCompact,
                  {
                    color: isSelected ? colors.textOnAccent : colors.textSecondary,
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  cardRegular: {
    padding: SPACING.md,
    gap: 10,
  },
  cardCompact: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 15,
  },
  titleCompact: {
    fontSize: 13,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  previewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: RADII.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  previewText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: RADII.sm,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADII.sm - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnCompact: {
    paddingVertical: 6,
  },
  segmentText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  segmentTextCompact: {
    fontSize: 12,
  },
});
