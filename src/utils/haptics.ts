import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

/**
 * Crisp, physical tactile feedback for every single bead tap (beads 1 to 107).
 * Uses Medium impact haptics with a 25ms Vibration fallback for Android/web.
 */
export async function triggerBeadTapHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      Vibration.vibrate(25);
    } catch {
      // Ignore on browsers without Vibration API support.
    }
    return;
  }

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch {
    try {
      Vibration.vibrate(25);
    } catch {
      // Ignore on simulators or devices without vibration support.
    }
  }
}

/**
 * Quiet selection feedback for undo or goal adjustment.
 */
export async function triggerSelectionHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Haptics.selectionAsync();
  } catch {
    // Ignore on unsupported devices.
  }
}

/**
 * Distinct double-pulse celebratory vibration when completing bead 108 (1 full round).
 */
export async function triggerRoundCompleteHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      Vibration.vibrate([0, 90, 70, 140]);
    } catch {
      // Ignore on unsupported browsers.
    }
    return;
  }

  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    if (Platform.OS === 'android') {
      Vibration.vibrate([0, 90, 70, 140]);
    } else {
      setTimeout(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      }, 140);
    }
  } catch {
    try {
      Vibration.vibrate([0, 90, 70, 140]);
    } catch {
      // No-op
    }
  }
}
