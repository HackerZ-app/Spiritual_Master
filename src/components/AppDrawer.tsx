import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, usePathname } from 'expo-router';
import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Animated,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CompletionVoiceSelector } from '@/components/CompletionVoiceSelector';
import { DevoteeAvatar } from '@/components/DevoteeAvatar';
import { useAppSettings } from '@/hooks/useAppSettings';
import { useAppUpdates } from '@/hooks/useAppUpdates';
import { useAuth } from '@/hooks/useAuth';
import { useJapaStorage } from '@/hooks/useJapaStorage';
import { useVoiceSettings } from '@/hooks/useVoiceSettings';
import { useTheme } from '@/theme/ThemeContext';
import { FONTS, RADII, SPACING } from '@/theme/tokens';
import { isAdminUser } from '@/utils/admin';
import { triggerSelectionHaptic } from '@/utils/haptics';

interface AppDrawerProps {
  visible: boolean;
  onClose: () => void;
}

const DRAWER_WIDTH = 292;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

interface NavItem {
  label: string;
  route:
    | '/account'
    | '/sangha'
    | '/leaderboard'
    | '/reminders'
    | '/theme'
    | '/sadhana'
    | '/settings'
    | '/admin';
  icon: keyof typeof Ionicons.glyphMap;
  subtitle?: string;
}

export function AppDrawer({ visible, onClose }: AppDrawerProps) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const { colors, theme } = useTheme();
  const { user, profile } = useAuth();
  const { stats } = useJapaStorage();
  const { isVoiceMuted, toggleVoiceMuted, completionVoice } = useVoiceSettings();
  const { circleMode } = useAppSettings();
  const {
    status: updateStatus,
    statusMessage: updateStatusMessage,
    hasUpdate,
    checkAndApplyUpdate,
  } = useAppUpdates();

  const [slideAnim] = React.useState(() => new Animated.Value(-DRAWER_WIDTH));
  const [backdropAnim] = React.useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(-DRAWER_WIDTH);
      backdropAnim.setValue(0);
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 240,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 240,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]).start();
    }
  }, [visible, slideAnim, backdropAnim]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 180,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start(() => {
      onClose();
    });
  };

  const handleNavigate = (route: NavItem['route']) => {
    triggerSelectionHaptic();
    onClose();
    router.push(route);
  };

  const displayName = user
    ? (profile?.display_name ??
        (user.user_metadata?.display_name as string | undefined) ??
        user.email?.split('@')[0] ??
        'Sadhaka')
    : 'Guest Sadhaka';

  const navItems: NavItem[] = [
    { label: 'Profile', route: '/account', icon: 'person-outline' },
    { label: 'Sangha', route: '/sangha', icon: 'people-outline' },
    { label: 'Leaderboard', route: '/leaderboard', icon: 'trophy-outline' },
    { label: 'Notification', route: '/reminders', icon: 'notifications-outline' },
    {
      label: 'Theme',
      route: '/theme',
      icon: 'color-palette-outline',
      subtitle: theme.name,
    },
    { label: 'Logs', route: '/sadhana', icon: 'calendar-outline' },
    {
      label: 'Settings',
      route: '/settings',
      icon: 'settings-outline',
      subtitle: circleMode === 'draggable' ? 'Floating circle' : 'Fixed circle',
    },
  ];

  const streakLabel =
    stats.currentStreak === 1 ? '1 Day' : `${stats.currentStreak} Days`;
  const showAdmin = isAdminUser(user?.email);
  const appVersion = Constants.expoConfig?.version ?? '1.0.0';
  const isUpdateBusy =
    updateStatus === 'checking' || updateStatus === 'downloading';

  const updateTitle =
    updateStatus === 'checking'
      ? 'Checking...'
      : updateStatus === 'downloading'
        ? 'Downloading update...'
        : hasUpdate
          ? 'Restart to Update'
          : updateStatus === 'up_to_date'
            ? 'Up to date ✓'
            : 'Check for Updates';

  const updateSubtitle = updateStatusMessage || 'App Update';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <View style={styles.root}>
        <Animated.View
          style={[
            styles.backdrop,
            { backgroundColor: colors.overlay, opacity: backdropAnim },
          ]}
        >
          <Pressable style={styles.backdropPress} onPress={handleClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.drawer,
            {
              width: DRAWER_WIDTH,
              backgroundColor: colors.background,
              borderRightColor: colors.border,
              paddingTop: Math.max(insets.top, SPACING.md) + SPACING.sm,
              paddingBottom: Math.max(insets.bottom, SPACING.md),
              transform: [{ translateX: slideAnim }],
            },
          ]}
        >
          {/* Drawer Header */}
          <View
            style={[
              styles.headerCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderSubtle,
              },
            ]}
          >
            <View style={styles.headerTopRow}>
              <DevoteeAvatar
                avatarSeed={profile?.avatar_seed}
                displayName={displayName}
                size={44}
              />

              <Pressable
                onPress={handleClose}
                hitSlop={8}
                style={[styles.closeBtn, { backgroundColor: colors.surfaceElevated }]}
                accessibilityRole="button"
                accessibilityLabel="Close menu"
              >
                <Ionicons name="close" size={18} color={colors.textSecondary} />
              </Pressable>
            </View>

            <Text style={[styles.displayName, { color: colors.textPrimary }]} numberOfLines={1}>
              {displayName}
            </Text>

            <Text style={[styles.syncSubtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {user ? user.email ?? 'Cloud Sync Active' : 'Offline · Local Storage'}
            </Text>

            <View style={styles.badgesRow}>
              <View
                style={[
                  styles.streakPill,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.goldSoft,
                  },
                ]}
              >
                <Ionicons name="flame" size={13} color={colors.primary} />
                <Text style={[styles.streakText, { color: colors.textPrimary }]}>
                  {streakLabel}
                </Text>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: user ? colors.successSoft : colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    { color: user ? colors.success : colors.textMuted },
                  ]}
                >
                  {user ? 'Synced' : 'Local'}
                </Text>
              </View>
            </View>
          </View>

          {/* Navigation Items */}
          <ScrollView
            style={styles.navScroll}
            contentContainerStyle={styles.navList}
            showsVerticalScrollIndicator={false}
          >
            {navItems.map((item) => {
              const isActive = pathname === item.route;
              return (
                <Pressable
                  key={item.route}
                  onPress={() => handleNavigate(item.route)}
                  style={({ pressed }) => [
                    styles.navItem,
                    isActive && {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.goldSoft,
                    },
                    pressed && !isActive && { backgroundColor: colors.surface },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                >
                  <View
                    style={[
                      styles.navIconBox,
                      {
                        backgroundColor: isActive
                          ? colors.surfaceElevated
                          : colors.surface,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={isActive ? colors.primary : colors.textSecondary}
                    />
                  </View>

                  <View style={styles.navTextCol}>
                    <Text
                      style={[
                        styles.navLabel,
                        { color: isActive ? colors.primary : colors.textPrimary },
                      ]}
                    >
                      {item.label}
                    </Text>
                    {item.subtitle ? (
                      <Text
                        style={[styles.navSublabel, { color: colors.textMuted }]}
                        numberOfLines={1}
                      >
                        {item.subtitle}
                      </Text>
                    ) : null}
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={isActive ? colors.primary : colors.textMuted}
                  />
                </Pressable>
              );
            })}

            {showAdmin ? (
              <View
                style={[styles.adminSection, { borderTopColor: colors.borderSubtle }]}
              >
                <Pressable
                  onPress={() => handleNavigate('/admin')}
                  style={({ pressed }) => [
                    styles.navItem,
                    pathname === '/admin' && {
                      backgroundColor: colors.primarySoft,
                      borderColor: colors.goldSoft,
                    },
                    pressed && pathname !== '/admin' && { backgroundColor: colors.surface },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Admin Dashboard"
                >
                  <View
                    style={[
                      styles.navIconBox,
                      {
                        backgroundColor:
                          pathname === '/admin'
                            ? colors.surfaceElevated
                            : colors.primarySoft,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={18}
                      color={colors.primary}
                    />
                  </View>

                  <View style={styles.navTextCol}>
                    <Text
                      style={[
                        styles.navLabel,
                        {
                          color:
                            pathname === '/admin' ? colors.primary : colors.textPrimary,
                        },
                      ]}
                    >
                      Admin
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.adminPill,
                      {
                        backgroundColor: colors.primarySoft,
                        borderColor: colors.goldSoft,
                      },
                    ]}
                  >
                    <Text style={[styles.adminPillText, { color: colors.primary }]}>
                      Admin
                    </Text>
                  </View>

                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={pathname === '/admin' ? colors.primary : colors.textMuted}
                  />
                </Pressable>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.bottomControls}>
            {/* Voice Cues Mute/Unmute Toggle */}
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                toggleVoiceMuted();
              }}
              style={({ pressed }) => [
                styles.voiceToggleCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderSubtle,
                },
                pressed && { backgroundColor: colors.primarySoft },
              ]}
              accessibilityRole="switch"
              accessibilityState={{ checked: !isVoiceMuted }}
              accessibilityLabel={
                isVoiceMuted ? 'Unmute voice cues' : 'Mute voice cues'
              }
            >
              <View
                style={[
                  styles.navIconBox,
                  {
                    backgroundColor: isVoiceMuted
                      ? colors.surfaceElevated
                      : colors.primarySoft,
                  },
                ]}
              >
                <Ionicons
                  name={isVoiceMuted ? 'volume-mute-outline' : 'volume-high-outline'}
                  size={18}
                  color={isVoiceMuted ? colors.textMuted : colors.primary}
                />
              </View>

              <View style={styles.navTextCol}>
                <Text style={[styles.navLabel, { color: colors.textPrimary }]}>
                  Voice Cues
                </Text>
                <Text style={[styles.navSublabel, { color: colors.textMuted }]}>
                  {isVoiceMuted
                    ? 'Muted (quiet mode)'
                    : completionVoice === 'gauranga'
                      ? '“Hare Krishna” & “Gauranga”'
                      : '“Hare Krishna” & “Hari Bol”'}
                </Text>
              </View>

              <View
                style={[
                  styles.voiceStatePill,
                  {
                    backgroundColor: isVoiceMuted
                      ? colors.surfaceElevated
                      : colors.primarySoft,
                    borderColor: isVoiceMuted ? colors.border : colors.goldSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.voiceStateText,
                    { color: isVoiceMuted ? colors.textMuted : colors.primary },
                  ]}
                >
                  {isVoiceMuted ? 'Muted' : 'On'}
                </Text>
              </View>
            </Pressable>

            <CompletionVoiceSelector compact />

            {/* App OTA Update Action */}
            <Pressable
              onPress={() => {
                triggerSelectionHaptic();
                void checkAndApplyUpdate();
              }}
              disabled={isUpdateBusy}
              style={({ pressed }) => [
                styles.voiceToggleCard,
                {
                  backgroundColor: hasUpdate ? colors.primarySoft : colors.surface,
                  borderColor: hasUpdate ? colors.goldSoft : colors.borderSubtle,
                },
                pressed && !isUpdateBusy && { backgroundColor: colors.primarySoft },
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: isUpdateBusy, busy: isUpdateBusy }}
              accessibilityLabel={`App Update: ${updateTitle}. ${updateSubtitle}`}
            >
              <View
                style={[
                  styles.navIconBox,
                  {
                    backgroundColor: hasUpdate
                      ? colors.surfaceElevated
                      : updateStatus === 'up_to_date'
                        ? colors.successSoft
                        : updateStatus === 'error'
                          ? colors.dangerSoft
                          : colors.primarySoft,
                  },
                ]}
              >
                {isUpdateBusy ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Ionicons
                    name={
                      hasUpdate
                        ? 'arrow-up-circle-outline'
                        : updateStatus === 'up_to_date'
                          ? 'checkmark-circle-outline'
                          : updateStatus === 'error'
                            ? 'alert-circle-outline'
                            : 'cloud-download-outline'
                    }
                    size={18}
                    color={
                      hasUpdate
                        ? colors.primary
                        : updateStatus === 'up_to_date'
                          ? colors.success
                          : updateStatus === 'error'
                            ? colors.danger
                            : colors.primary
                    }
                  />
                )}
              </View>

              <View style={styles.navTextCol}>
                <Text
                  style={[
                    styles.navLabel,
                    { color: hasUpdate ? colors.primary : colors.textPrimary },
                  ]}
                >
                  {updateTitle}
                </Text>
                <Text
                  style={[
                    styles.navSublabel,
                    {
                      color:
                        updateStatus === 'error'
                          ? colors.danger
                          : updateStatus === 'up_to_date'
                            ? colors.success
                            : colors.textMuted,
                    },
                  ]}
                  numberOfLines={2}
                >
                  {updateSubtitle}
                </Text>
              </View>

              <View
                style={[
                  styles.voiceStatePill,
                  {
                    backgroundColor: hasUpdate
                      ? colors.primary
                      : colors.surfaceElevated,
                    borderColor: hasUpdate ? colors.primary : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.voiceStateText,
                    {
                      color: hasUpdate
                        ? colors.textOnAccent
                        : colors.textMuted,
                    },
                  ]}
                >
                  {hasUpdate ? 'New' : `v${appVersion}`}
                </Text>
              </View>
            </Pressable>
          </View>

          {/* Drawer Footer */}
          <View style={[styles.footer, { borderTopColor: colors.borderSubtle }]}>
            <Text style={[styles.footerBlessing, { color: colors.gold }]}>
              Hare Krishna Mahamantra
            </Text>
            <Text style={[styles.footerVersion, { color: colors.textMuted }]}>
              {`Japa Sadhana · v${appVersion}`}
            </Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  backdropPress: {
    flex: 1,
  },
  drawer: {
    height: '100%',
    borderRightWidth: 1,
    paddingHorizontal: SPACING.md,
    justifyContent: 'space-between',
    gap: SPACING.sm + 4,
  },
  bottomControls: {
    gap: SPACING.sm,
  },
  headerCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 6,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: RADII.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  displayName: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 22,
    lineHeight: 26,
  },
  syncSubtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 12,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  streakText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
  },
  statusBadge: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  statusText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  navScroll: {
    flex: 1,
  },
  navList: {
    gap: 5,
    paddingBottom: 4,
  },
  adminSection: {
    marginTop: 6,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  adminPill: {
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.full,
  },
  adminPillText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  navIconBox: {
    width: 34,
    height: 34,
    borderRadius: RADII.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTextCol: {
    flex: 1,
  },
  navLabel: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
  },
  navSublabel: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
    marginTop: 1,
  },
  footer: {
    borderTopWidth: 1,
    paddingTop: SPACING.sm + 4,
    alignItems: 'center',
    gap: 2,
  },
  voiceToggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  voiceStatePill: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.full,
  },
  voiceStateText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
  },
  footerBlessing: {
    fontFamily: FONTS.serifMedium,
    fontSize: 15,
  },
  footerVersion: {
    fontFamily: FONTS.sansRegular,
    fontSize: 11,
  },
});
