import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { DailyRecord } from '@/types/japa';
import {
  addDaysToDateKey,
  formatDateKeyLong,
  formatMonthShort,
  parseDateKey,
} from '@/utils/date';
import { HeatmapLevel, getHeatmapIntensity } from '@/utils/sadhana';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface SadhanaHeatmapProps {
  dailyRecords: Record<string, DailyRecord>;
  todayKey: string;
  fallbackGoal: number;
  weeksToShow?: number;
}

interface HeatmapCell {
  dateKey: string;
  isFuture: boolean;
  level: HeatmapLevel;
  record?: DailyRecord;
}

interface HeatmapWeek {
  weekStartKey: string;
  monthLabel: string;
  cells: HeatmapCell[];
}

const WEEKDAY_LABELS = ['', 'M', '', 'W', '', 'F', ''];
const LEGEND_LEVELS: HeatmapLevel[] = [0, 1, 2, 3, 4];

export function SadhanaHeatmap({
  dailyRecords,
  todayKey,
  fallbackGoal,
  weeksToShow = 12,
}: SadhanaHeatmapProps) {
  const { colors } = useTheme();
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const weeks = useMemo<HeatmapWeek[]>(() => {
    const todayDate = parseDateKey(todayKey);
    const todayWeekday = todayDate.getDay(); // 0 (Sun) - 6 (Sat)
    const currentWeekStartKey = addDaysToDateKey(todayKey, -todayWeekday);
    const firstWeekStartKey = addDaysToDateKey(
      currentWeekStartKey,
      -(weeksToShow - 1) * 7
    );

    const result: HeatmapWeek[] = [];
    let lastShownMonth = '';

    for (let weekIdx = 0; weekIdx < weeksToShow; weekIdx++) {
      const weekStartKey = addDaysToDateKey(firstWeekStartKey, weekIdx * 7);
      const cells: HeatmapCell[] = [];
      let weekMonthLabel = '';

      for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
        const dateKey = addDaysToDateKey(weekStartKey, dayIdx);
        const isFuture = dateKey > todayKey;
        const record = dailyRecords[dateKey];
        const level: HeatmapLevel = isFuture
          ? 0
          : getHeatmapIntensity(record, fallbackGoal);

        if (dayIdx === 0 || dateKey.endsWith('-01')) {
          const month = formatMonthShort(dateKey);
          if (month !== lastShownMonth) {
            weekMonthLabel = month;
            lastShownMonth = month;
          }
        }

        cells.push({
          dateKey,
          isFuture,
          level,
          record,
        });
      }

      result.push({
        weekStartKey,
        monthLabel: weekMonthLabel,
        cells,
      });
    }

    return result;
  }, [dailyRecords, fallbackGoal, todayKey, weeksToShow]);

  const selectedRecord = dailyRecords[selectedDateKey];
  const selectedGoal = selectedRecord?.dailyGoal ?? fallbackGoal;
  const selectedRounds = selectedRecord?.roundsCompleted ?? 0;
  const selectedPoints = selectedRecord?.pointsEarned ?? 0;
  const selectedGoalMet = selectedRecord?.goalMet ?? false;

  const handleSelectCell = (dateKey: string) => {
    triggerSelectionHaptic();
    setSelectedDateKey(dateKey);
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
      ]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Sadhana Heatmap</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Last {weeksToShow} weeks of daily japa
          </Text>
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.gridScrollContent}
      >
        <View style={styles.gridWrapper}>
          <View style={styles.weekdayColumn}>
            <View style={styles.monthSpacer} />
            {WEEKDAY_LABELS.map((label, idx) => (
              <View key={idx} style={styles.weekdayLabelCell}>
                <Text style={[styles.weekdayLabel, { color: colors.textMuted }]}>
                  {label}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.weeksRow}>
            {weeks.map((week) => (
              <View key={week.weekStartKey} style={styles.weekColumn}>
                <View style={styles.monthCell}>
                  <Text
                    style={[styles.monthLabel, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {week.monthLabel}
                  </Text>
                </View>

                {week.cells.map((cell) => {
                  const isSelected = cell.dateKey === selectedDateKey;
                  const isToday = cell.dateKey === todayKey;

                  return (
                    <Pressable
                      key={cell.dateKey}
                      disabled={cell.isFuture}
                      onPress={() => handleSelectCell(cell.dateKey)}
                      style={[
                        styles.cell,
                        { backgroundColor: colors.heatmap[cell.level] },
                        cell.level === 0 && {
                          borderWidth: 1,
                          borderColor: colors.borderSubtle,
                        },
                        cell.isFuture && styles.cellFuture,
                        isToday &&
                          !isSelected && {
                            borderWidth: 1.5,
                            borderColor: colors.gold,
                          },
                        isSelected && {
                          borderWidth: 2,
                          borderColor: colors.textPrimary,
                        },
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`${formatDateKeyLong(cell.dateKey)}, ${
                        cell.record?.roundsCompleted ?? 0
                      } rounds`}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={styles.legendRow}>
        <Text style={[styles.legendText, { color: colors.textMuted }]}>Less</Text>
        <View style={styles.legendSwatches}>
          {LEGEND_LEVELS.map((lvl) => (
            <View
              key={lvl}
              style={[
                styles.legendCell,
                { backgroundColor: colors.heatmap[lvl] },
                lvl === 0 && { borderWidth: 1, borderColor: colors.borderSubtle },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.legendText, { color: colors.textMuted }]}>More</Text>
      </View>

      <View
        style={[
          styles.detailCard,
          { backgroundColor: colors.surface, borderColor: colors.borderSubtle },
        ]}
      >
        <View style={styles.detailTopRow}>
          <Text style={[styles.detailDate, { color: colors.textPrimary }]}>
            {selectedDateKey === todayKey
              ? `Today · ${formatDateKeyLong(selectedDateKey)}`
              : formatDateKeyLong(selectedDateKey)}
          </Text>
          {selectedGoalMet ? (
            <View style={[styles.goalMetPill, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="checkmark-circle" size={12} color={colors.success} />
              <Text style={[styles.goalMetText, { color: colors.success }]}>Goal Met</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.detailBottomRow}>
          <Text style={[styles.detailMetric, { color: colors.textSecondary }]}>
            <Text style={[styles.detailStrong, { color: colors.textPrimary }]}>
              {selectedRounds}
            </Text>
            {` / ${selectedGoal} ${selectedGoal === 1 ? 'Round' : 'Rounds'}`}
          </Text>
          <Text style={[styles.detailPoints, { color: colors.primary }]}>
            +{selectedPoints} pts
          </Text>
        </View>
      </View>
    </View>
  );
}

const CELL_SIZE = 18;
const CELL_GAP = 4;

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 22,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    marginTop: 2,
  },
  gridScrollContent: {
    paddingVertical: 2,
  },
  gridWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  weekdayColumn: {
    gap: CELL_GAP,
  },
  monthSpacer: {
    height: 16,
  },
  weekdayLabelCell: {
    width: 14,
    height: CELL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
  },
  weeksRow: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  weekColumn: {
    gap: CELL_GAP,
  },
  monthCell: {
    height: 16,
    justifyContent: 'center',
  },
  monthLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 10,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 4,
  },
  cellFuture: {
    opacity: 0.28,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  legendSwatches: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
  },
  detailCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 4,
    gap: 6,
  },
  detailTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  detailDate: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 13,
  },
  goalMetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
  },
  goalMetText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  detailBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailMetric: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  detailStrong: {
    fontFamily: FONTS.sansBold,
  },
  detailPoints: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
});
