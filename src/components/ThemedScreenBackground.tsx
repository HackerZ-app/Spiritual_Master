import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import { useTheme } from '@/theme/ThemeContext';

interface ThemedScreenBackgroundProps {
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export function ThemedScreenBackground({
  style,
  children,
}: ThemedScreenBackgroundProps) {
  const { theme, colors } = useTheme();

  if (theme.bgGradient) {
    return (
      <LinearGradient
        colors={theme.bgGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={[{ flex: 1 }, style]}
      >
        {children}
      </LinearGradient>
    );
  }

  return (
    <View style={[{ flex: 1, backgroundColor: colors.background }, style]}>
      {children}
    </View>
  );
}
