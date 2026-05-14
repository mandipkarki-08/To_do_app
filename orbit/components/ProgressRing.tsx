import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { type OrbitPalette } from '@/constants/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({
  progress,
  size = 132,
  stroke = 10,
  palette,
  label,
  sublabel,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  palette: OrbitPalette;
  label: string;
  sublabel?: string;
}) {
  const p = Math.min(100, Math.max(0, progress));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const anim = useSharedValue(0);

  useEffect(() => {
    anim.value = withTiming(p / 100, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [p, anim]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - anim.value),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.border}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={palette.chartFill}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedProps}
          strokeLinecap="round"
        />
      </Svg>
      <View style={{ alignItems: 'center' }}>
        <Text style={[styles.label, { color: palette.text }]}>{label}</Text>
        {sublabel ? (
          <Text style={[styles.sub, { color: palette.textMuted }]} numberOfLines={1}>
            {sublabel}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 22, fontWeight: '700', letterSpacing: -0.4 },
  sub: { fontSize: 12, marginTop: 4, maxWidth: 96, textAlign: 'center' },
});
