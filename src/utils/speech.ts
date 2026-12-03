import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

interface SpeakOptions {
  rate: number;
  pitch: number;
}

async function speakPhrase(phrase: string, options: SpeakOptions): Promise<void> {
  if (Platform.OS === 'web') {
    if (
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined'
    ) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(phrase);
        utterance.rate = options.rate;
        utterance.pitch = options.pitch;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore browser speech synthesis failures (e.g. autoplay restrictions).
      }
    }
    return;
  }

  try {
    await Speech.stop();
  } catch {
    // Ignore if nothing was currently speaking.
  }

  try {
    Speech.speak(phrase, {
      rate: options.rate,
      pitch: options.pitch,
    });
  } catch {
    // Ignore on devices without TTS engine support.
  }
}

/**
 * Softly speaks "Hare Krishna" when a chanting reminder fires or is tested.
 */
export async function speakHareKrishnaReminder(): Promise<void> {
  await speakPhrase('Hare Krishna', { rate: 0.88, pitch: 1.0 });
}

/**
 * Speaks "Hari Bol" upon completing bead 108 (1 full round).
 */
export async function speakHariBolCelebration(): Promise<void> {
  await speakPhrase('Hari Bol', { rate: 0.9, pitch: 1.05 });
}
