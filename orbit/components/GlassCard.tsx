import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { orbitRadii, type OrbitPalette } from '@/constants/theme';

export function GlassCard({
  children,
  palette,
  style,
  intensity = 42,
}: {
  children: React.ReactNode;
  palette: OrbitPalette;
  style?: ViewStyle;
  intensity?: number;
}) {
  if (Platform.OS === 'web') {
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: palette.bgElevated,
            borderColor: palette.border,
            shadowColor: palette.shadow,
          },
          style,
        ]}>
        {children}
      </View>
    );
  }
  return (
    <View style={[styles.shadowWrap, { shadowColor: palette.shadow }, style]}>
      <BlurView
        intensity={intensity}
        tint={palette.mode === 'dark' ? 'dark' : 'light'}
        style={[
          styles.card,
          {
            backgroundColor: palette.mode === 'dark' ? 'rgba(20,24,40,0.35)' : 'rgba(255,255,255,0.45)',
            borderColor: palette.glassBorder,
          },
        ]}>
        {children}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: orbitRadii.lg,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 8,
  },
  card: {
    borderRadius: orbitRadii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
    padding: 16,
  },
});
