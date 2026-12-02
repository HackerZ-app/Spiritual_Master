import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { COLORS, FONTS, HEATMAP_COLORS, RADII, SPACING } from '@/theme/tokens';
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
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Sadhana Heatmap</Text>
          <Text style={styles.subtitle}>Last {weeksToShow} weeks of daily japa</Text>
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
                <Text style={styles.weekdayLabel}>{label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.weeksRow}>
            {weeks.map((week) => (
              <View key={week.weekStartKey} style={styles.weekColumn}>
                <View style={styles.monthCell}>
                  <Text style={styles.monthLabel} numberOfLines={1}>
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
                        { backgroundColor: HEATMAP_COLORS[cell.level] },
                        cell.level === 0 && styles.cellEmptyBorder,
                        cell.isFuture && styles.cellFuture,
                        isToday && !isSelected && styles.cellToday,
                        isSelected && styles.cellSelected,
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
        <Text style={styles.legendText}>Less</Text>
        <View style={styles.legendSwatches}>
          {LEGEND_LEVELS.map((lvl) => (
            <View
              key={lvl}
              style={[
                styles.legendCell,
                { backgroundColor: HEATMAP_COLORS[lvl] },
                lvl === 0 && styles.cellEmptyBorder,
              ]}
            />
          ))}
        </View>
        <Text style={styles.legendText}>More</Text>
      </View>

      <View style={styles.detailCard}>
        <View style={styles.detailTopRow}>
          <Text style={styles.detailDate}>
            {selectedDateKey === todayKey
              ? `Today · ${formatDateKeyLong(selectedDateKey)}`
              : formatDateKeyLong(selectedDateKey)}
          </Text>
          {selectedGoalMet ? (
            <View style={styles.goalMetPill}>
              <Ionicons name="checkmark-circle" size={12} color={COLORS.success} />
              <Text style={styles.goalMetText}>Goal Met</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.detailBottomRow}>
          <Text style={styles.detailMetric}>
            <Text style={styles.detailStrong}>{selectedRounds}</Text>
            {` / ${selectedGoal} ${selectedGoal === 1 ? 'Round' : 'Rounds'}`}
          </Text>
          <Text style={styles.detailPoints}>+{selectedPoints} pts</Text>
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
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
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
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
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
    color: COLORS.textMuted,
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
    color: COLORS.textSecondary,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 4,
  },
  cellEmptyBorder: {
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  cellFuture: {
    opacity: 0.28,
  },
  cellToday: {
    borderWidth: 1.5,
    borderColor: COLORS.gold,
  },
  cellSelected: {
    borderWidth: 2,
    borderColor: COLORS.textPrimary,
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
    color: COLORS.textMuted,
  },
  detailCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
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
    color: COLORS.textPrimary,
  },
  goalMetPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
  },
  goalMetText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    color: COLORS.success,
  },
  detailBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailMetric: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    color: COLORS.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  detailStrong: {
    fontFamily: FONTS.sansBold,
    color: COLORS.textPrimary,
  },
  detailPoints: {
    fontFamily: FONTS.sansBold,
    fontSize: 13,
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
});
