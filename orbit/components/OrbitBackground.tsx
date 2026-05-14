import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { paletteFor, type OrbitPalette } from '@/constants/theme';

export function OrbitBackground({
  scheme,
  accentPair,
  children,
}: {
  scheme: 'light' | 'dark' | null | undefined;
  accentPair?: [string, string];
  children: React.ReactNode;
}) {
  const p = paletteFor(scheme);
  const top = accentPair?.[0] ?? p.meshTop;
  const bottom = accentPair?.[1] ?? p.meshBottom;
  return (
    <View style={[styles.wrap, { backgroundColor: p.bg }]}>
      <LinearGradient
        colors={[top, p.bg, bottom]}
        locations={[0, 0.45, 1]}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
});

export { paletteFor, type OrbitPalette };
