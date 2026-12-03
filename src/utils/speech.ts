import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export type CompletionVoice = 'haribol' | 'gauranga';

interface SpeakOptions {
  rate: number;
  pitch: number;
}

const PREFERRED_VOICE_PATTERNS = [
  'en-in-x-ene-network',
  'en-in-x-enc-network',
  'en-in-x-end-network',
  'en-in-x-ena-network',
  'hi-in-x-hia-network',
  'hi-in-x-hid-network',
  'lekha',
  'rishi',
  'isha',
  'veena',
  'neel',
  'google हिन्दी',
  'google hindi',
  'google uk english female',
];

let cachedNativeVoice: Speech.Voice | null = null;
let nativeVoiceLookupPromise: Promise<Speech.Voice | null> | null = null;

function scoreVoiceCandidate(idOrName: string, language: string, isEnhanced: boolean): number {
  const haystack = idOrName.toLowerCase();
  const lang = language.toLowerCase();
  let score = 0;

  for (let i = 0; i < PREFERRED_VOICE_PATTERNS.length; i++) {
    if (haystack.includes(PREFERRED_VOICE_PATTERNS[i])) {
      score += 120 - i * 4;
      break;
    }
  }

  if (isEnhanced) {
    score += 45;
  }
  if (
    haystack.includes('network') ||
    haystack.includes('natural') ||
    haystack.includes('neural') ||
    haystack.includes('enhanced') ||
    haystack.includes('premium')
  ) {
    score += 30;
  }

  if (lang === 'en-in' || lang.startsWith('en_in')) {
    score += 42;
  } else if (lang === 'hi-in' || lang.startsWith('hi_in') || lang === 'hi') {
    score += 34;
  } else if (lang === 'en-gb') {
    score += 18;
  } else if (lang.startsWith('en')) {
    score += 10;
  }

  if (haystack.includes('compact') || haystack.includes('espeak')) {
    score -= 40;
  }

  return score;
}

async function getBestNativeVoice(): Promise<Speech.Voice | null> {
  if (Platform.OS === 'web') {
    return null;
  }

  if (cachedNativeVoice) {
    return cachedNativeVoice;
  }

  if (!nativeVoiceLookupPromise) {
    nativeVoiceLookupPromise = Speech.getAvailableVoicesAsync()
      .then((voices) => {
        if (!voices || voices.length === 0) {
          // Allow retry on next speech call if TTS engine had not finished binding yet.
          nativeVoiceLookupPromise = null;
          return null;
        }

        let best: Speech.Voice | null = null;
        let bestScore = -Infinity;

        for (const voice of voices) {
          const score = scoreVoiceCandidate(
            `${voice.identifier} ${voice.name}`,
            voice.language ?? '',
            voice.quality === Speech.VoiceQuality.Enhanced
          );
          if (score > bestScore) {
            bestScore = score;
            best = voice;
          }
        }

        if (best && bestScore > 0) {
          cachedNativeVoice = best;
          return best;
        }

        nativeVoiceLookupPromise = null;
        return null;
      })
      .catch(() => {
        nativeVoiceLookupPromise = null;
        return null;
      });
  }

  return nativeVoiceLookupPromise;
}

function getBestWebVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }

  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) {
    return null;
  }

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -Infinity;

  for (const voice of voices) {
    const score = scoreVoiceCandidate(
      `${voice.voiceURI} ${voice.name}`,
      voice.lang ?? '',
      !voice.localService
    );
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }

  return bestScore > 0 ? best : null;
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
        const preferredWebVoice = getBestWebVoice();
        if (preferredWebVoice) {
          utterance.voice = preferredWebVoice;
          utterance.lang = preferredWebVoice.lang;
        }
        utterance.rate = options.rate;
        utterance.pitch = options.pitch;
        window.speechSynthesis.speak(utterance);
      } catch {
        // Ignore browser speech synthesis failures (e.g. autoplay restrictions).
      }
    }
    return;
  }

  const preferredVoice = await getBestNativeVoice();

  try {
    await Speech.stop();
  } catch {
    // Ignore if nothing was currently speaking.
  }

  try {
    Speech.speak(phrase, {
      rate: options.rate,
      pitch: options.pitch,
      ...(preferredVoice
        ? {
            voice: preferredVoice.identifier,
            language: preferredVoice.language,
          }
        : {}),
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
 * Speaks the user-selected round completion mantra ("Hari Bol!" or "Gauranga!")
 * with warm, natural pacing.
 */
export async function speakRoundCompletion(voice: CompletionVoice): Promise<void> {
  if (voice === 'gauranga') {
    await speakPhrase('Gauranga!', { rate: 0.82, pitch: 1.0 });
    return;
  }

  await speakPhrase('Hari Bol!', { rate: 0.85, pitch: 1.02 });
}

export async function speakHariBolCelebration(): Promise<void> {
  await speakRoundCompletion('haribol');
}
