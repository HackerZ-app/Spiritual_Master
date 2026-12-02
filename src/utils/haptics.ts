import * as Haptics from 'expo-haptics';
import { Platform, Vibration } from 'react-native';

/**
 * Subtle tactile feedback for every single bead tap.
 */
export async function triggerBeadTapHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
    return;
  }

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Ignore on simulators or devices without haptic support.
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
 * Distinct, stronger celebration vibration when completing bead 108 (1 full round).
 */
export async function triggerRoundCompleteHaptic(): Promise<void> {
  if (Platform.OS === 'web') {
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
    // Fallback to basic vibration if haptics engine is unavailable.
    try {
      Vibration.vibrate(200);
    } catch {
      // No-op
    }
  }
}
