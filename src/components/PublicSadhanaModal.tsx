import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { DevoteeAvatar } from '@/components/DevoteeAvatar';
import { SadhanaHeatmap } from '@/components/SadhanaHeatmap';
import { useAuth } from '@/hooks/useAuth';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { PublicDevoteeSadhana } from '@/types/sangha';
import { fetchPublicDevoteeSadhana } from '@/utils/cloudSync';
import { getSadhanaDateKey } from '@/utils/sadhanaDay';

interface PublicSadhanaModalProps {
  visible: boolean;
  targetUserId: string | null;
  targetDisplayName: string;
  targetAvatarSeed?: string | null;
  onClose: () => void;
}

function PublicSadhanaModalContent({
  targetUserId,
  targetDisplayName,
  targetAvatarSeed,
  onClose,
}: Omit<PublicSadhanaModalProps, 'visible'>) {
  const { user } = useAuth();
  const [data, setData] = useState<PublicDevoteeSadhana | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const viewerId = user?.id ?? null;

  useEffect(() => {
    if (!targetUserId) return;
    let active = true;

    fetchPublicDevoteeSadhana(targetUserId, viewerId)
      .then((res) => {
        if (!active) return;
        if (!res) {
          setErrorMsg('Could not load devotee Sadhana.');
        } else {
          setData(res);
        }
      })
      .catch(() => {
        if (active) setErrorMsg('Could not load devotee Sadhana.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [targetUserId, viewerId]);

  const displayName = data?.profile.display_name || targetDisplayName;
  const avatarSeed = data?.profile.avatar_seed ?? targetAvatarSeed;
  const todayKey = getSadhanaDateKey();

  return (
    <Pressable style={styles.backdrop} onPress={onClose}>
      <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
        <View style={styles.headerRow}>
          <View style={styles.headerIdentity}>
            <DevoteeAvatar avatarSeed={avatarSeed} displayName={displayName} size={42} />
            <View style={styles.headerTextCol}>
              <Text style={styles.eyebrow}>DEVOTEE SADHANA</Text>
              <Text style={styles.title} numberOfLines={1}>
                {displayName}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.closeBtnPressed]}
            accessibilityRole="button"
            accessibilityLabel="Close devotee Sadhana"
          >
            <Ionicons name="close" size={18} color={COLORS.textPrimary} />
          </Pressable>
        </View>

        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : errorMsg ? (
          <View style={styles.centerBox}>
            <Text style={styles.privateText}>{errorMsg}</Text>
          </View>
        ) : data?.isPrivate ? (
          <View style={styles.privateBox}>
            <View style={styles.lockCircle}>
              <Ionicons name="lock-closed-outline" size={24} color={COLORS.gold} />
            </View>
            <Text style={styles.privateTitle}>
              🔒 {displayName}&apos;s Sadhana log is private.
            </Text>
            <Text style={styles.privateText}>
              This devotee keeps their streak, points, and heatmap private.
            </Text>
          </View>
        ) : data ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Ionicons name="flame" size={16} color={COLORS.primary} />
                <Text style={styles.statValue}>{data.profile.current_streak}d</Text>
                <Text style={styles.statLabel}>Streak</Text>
              </View>
              <View style={styles.statBox}>
                <Ionicons name="sparkles" size={16} color={COLORS.primaryAccent} />
                <Text style={styles.statValue}>
                  {data.profile.total_points.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Points</Text>
              </View>
              <View style={styles.statBox}>
                <Ionicons name="flower-outline" size={16} color={COLORS.success} />
                <Text style={styles.statValue}>
                  {data.profile.total_rounds.toLocaleString()}
                </Text>
                <Text style={styles.statLabel}>Rounds</Text>
              </View>
            </View>

            <SadhanaHeatmap
              dailyRecords={data.dailyRecords}
              todayKey={todayKey}
              fallbackGoal={4}
            />
          </ScrollView>
        ) : null}
      </Pressable>
    </Pressable>
  );
}

export function PublicSadhanaModal({
  visible,
  targetUserId,
  targetDisplayName,
  targetAvatarSeed,
  onClose,
}: PublicSadhanaModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      {visible && targetUserId ? (
        <PublicSadhanaModalContent
          targetUserId={targetUserId}
          targetDisplayName={targetDisplayName}
          targetAvatarSeed={targetAvatarSeed}
          onClose={onClose}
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
    padding: SPACING.md,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: COLORS.background,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md + 4,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  headerIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 1.4,
    color: COLORS.gold,
  },
  title: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 24,
    lineHeight: 28,
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnPressed: {
    backgroundColor: COLORS.primarySoft,
  },
  centerBox: {
    paddingVertical: SPACING.xl,
    alignItems: 'center',
  },
  privateBox: {
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  lockCircle: {
    width: 52,
    height: 52,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  privateTitle: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 19,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  privateText: {
    fontFamily: FONTS.sansRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  scrollContent: {
    gap: SPACING.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: SPACING.sm + 4,
    paddingHorizontal: SPACING.sm,
    alignItems: 'center',
    gap: 3,
  },
  statValue: {
    fontFamily: FONTS.sansBold,
    fontSize: 18,
    color: COLORS.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontFamily: FONTS.sansMedium,
    fontSize: 11,
    color: COLORS.textSecondary,
  },
});
