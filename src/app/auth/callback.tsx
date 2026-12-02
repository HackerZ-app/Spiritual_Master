import { Ionicons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/hooks/useAuth';
import { COLORS, FONTS, RADII, SPACING } from '@/theme/tokens';
import { supabase } from '@/utils/supabase';

function extractParamsFromUrl(url: string | null): {
  code?: string;
  accessToken?: string;
  refreshToken?: string;
  errorDescription?: string;
} {
  if (!url) return {};
  try {
    const queryIndex = url.indexOf('?');
    const hashIndex = url.indexOf('#');
    const queryStr =
      queryIndex >= 0
        ? url.slice(queryIndex + 1, hashIndex > queryIndex ? hashIndex : undefined)
        : '';
    const hashStr = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';

    const queryParams = new URLSearchParams(queryStr);
    const hashParams = new URLSearchParams(hashStr);

    return {
      code: queryParams.get('code') ?? hashParams.get('code') ?? undefined,
      accessToken: hashParams.get('access_token') ?? queryParams.get('access_token') ?? undefined,
      refreshToken:
        hashParams.get('refresh_token') ?? queryParams.get('refresh_token') ?? undefined,
      errorDescription:
        queryParams.get('error_description') ??
        hashParams.get('error_description') ??
        undefined,
    };
  } catch {
    return {};
  }
}

export default function AuthCallbackScreen() {
  const { user } = useAuth();
  const params = useLocalSearchParams<{ code?: string; error_description?: string }>();
  const linkingUrl = Linking.useURL();

  const [status, setStatus] = useState<'verifying' | 'confirmed' | 'error'>(() =>
    !supabase ? 'error' : user ? 'confirmed' : 'verifying'
  );
  const [errorText, setErrorText] = useState<string | null>(() =>
    !supabase ? 'Supabase is not configured.' : null
  );
  const handledRef = useRef(false);

  const effectiveStatus = user ? 'confirmed' : status;

  // Finalize Supabase session from code or URL tokens
  useEffect(() => {
    if (!supabase || user || handledRef.current) {
      return;
    }

    const urlParams = extractParamsFromUrl(
      linkingUrl ?? (typeof window !== 'undefined' ? window.location.href : null)
    );
    const code = (typeof params.code === 'string' ? params.code : undefined) ?? urlParams.code;
    const errDesc =
      (typeof params.error_description === 'string'
        ? params.error_description
        : undefined) ?? urlParams.errorDescription;

    let active = true;

    async function finalizeSession() {
      if (!supabase) return;
      if (errDesc) {
        handledRef.current = true;
        if (active) {
          setStatus('error');
          setErrorText(errDesc);
        }
        return;
      }
      try {
        if (code) {
          handledRef.current = true;
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error && active) {
            setStatus('error');
            setErrorText(error.message);
            return;
          }
        } else if (urlParams.accessToken && urlParams.refreshToken) {
          handledRef.current = true;
          const { error } = await supabase.auth.setSession({
            access_token: urlParams.accessToken,
            refresh_token: urlParams.refreshToken,
          });
          if (error && active) {
            setStatus('error');
            setErrorText(error.message);
            return;
          }
        }

        const { data } = await supabase.auth.getSession();
        if (data.session && active) {
          setStatus('confirmed');
        }
      } catch (error) {
        if (active) {
          setStatus('error');
          setErrorText(
            error instanceof Error ? error.message : 'Unable to confirm your account.'
          );
        }
      }
    }

    finalizeSession();

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession && active) {
        setStatus('confirmed');
      }
    });

    return () => {
      active = false;
      authSub.subscription.unsubscribe();
    };
  }, [linkingUrl, params.code, params.error_description, user]);

  // Auto-navigate to the Chant screen once confirmed
  useEffect(() => {
    if (effectiveStatus !== 'confirmed') return;
    const timer = setTimeout(() => {
      router.replace('/');
    }, 1800);
    return () => clearTimeout(timer);
  }, [effectiveStatus]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.card}>
          {effectiveStatus === 'verifying' ? (
            <>
              <View style={styles.iconCircle}>
                <ActivityIndicator size="large" color={COLORS.primary} />
              </View>
              <Text style={styles.title}>Confirming Your Sacred Space</Text>
              <Text style={styles.subtitle}>
                Verifying your email and syncing your Sadhana...
              </Text>
            </>
          ) : effectiveStatus === 'confirmed' ? (
            <>
              <View style={[styles.iconCircle, styles.iconCircleSuccess]}>
                <Ionicons name="sparkles" size={30} color={COLORS.primary} />
              </View>
              <Text style={styles.eyebrow}>HARE KRISHNA</Text>
              <Text style={styles.title}>Enter the Joyful State</Text>
              <Text style={styles.subtitle}>
                Your sacred space is ready. Beginning your Sadhana...
              </Text>
              <Pressable
                onPress={() => router.replace('/')}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.primaryBtnPressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Begin Chanting</Text>
              </Pressable>
            </>
          ) : (
            <>
              <View style={[styles.iconCircle, styles.iconCircleError]}>
                <Ionicons name="alert-circle-outline" size={30} color={COLORS.danger} />
              </View>
              <Text style={styles.title}>Link Expired or Invalid</Text>
              <Text style={styles.subtitle}>
                {errorText ?? 'Please sign in or request a new confirmation email.'}
              </Text>
              <Pressable
                onPress={() => router.replace('/account')}
                style={({ pressed }) => [
                  styles.primaryBtn,
                  pressed && styles.primaryBtnPressed,
                ]}
              >
                <Text style={styles.primaryBtnText}>Go to Account</Text>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm + 4,
  },
  iconCircle: {
    width: 68,
    height: 68,
    borderRadius: RADII.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  iconCircleSuccess: {
    backgroundColor: COLORS.primarySoft,
    borderColor: COLORS.goldSoft,
  },
  iconCircleError: {
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.danger,
  },
  eyebrow: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1.6,
    color: COLORS.gold,
  },
  title: {
    fontFamily: FONTS.serifSemiBold,
    fontSize: 28,
    lineHeight: 32,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: FONTS.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  primaryBtn: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: RADII.full,
  },
  primaryBtnPressed: {
    backgroundColor: COLORS.primaryAccent,
  },
  primaryBtnText: {
    fontFamily: FONTS.sansSemiBold,
    fontSize: 14,
    color: '#FFFFFF',
  },
});
