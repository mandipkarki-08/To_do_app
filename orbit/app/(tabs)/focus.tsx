import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { OrbitBackground } from '@/components/OrbitBackground';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { orbitRadii } from '@/constants/theme';

type Mode = 'pomodoro' | 'stopwatch' | 'focus';

function formatClock(totalSeconds: number) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const prefs = useOrbitStore((s) => s.prefs);
  const logSession = useOrbitStore((s) => s.logSession);
  const activeWs = useOrbitStore((s) => s.activeWorkspaceId);

  const [mode, setMode] = useState<Mode>('pomodoro');
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(prefs.defaultPomodoroWork);
  const startedAt = useRef<number | null>(null);

  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.04, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [pulse]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: running ? pulse.value : 1 }],
  }));

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((prev) => {
        if (mode === 'stopwatch') return prev + 1;
        if (prev <= 1) {
          setTimeout(() => {
            setRunning(false);
            if (startedAt.current && (mode === 'pomodoro' || mode === 'focus')) {
              const planned =
                mode === 'pomodoro' ? prefs.defaultPomodoroWork : 50 * 60;
              logSession({
                workspaceId: activeWs,
                mode: mode === 'pomodoro' ? 'pomodoro' : 'focus',
                startedAt: startedAt.current,
                durationSeconds: planned,
              });
              startedAt.current = null;
            }
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, logSession, activeWs, prefs.defaultPomodoroWork]);

  const toggle = () => {
    if (!running) {
      startedAt.current = Date.now();
      setRunning(true);
    } else {
      setRunning(false);
      startedAt.current = null;
    }
  };

  const reset = () => {
    setRunning(false);
    startedAt.current = null;
    if (mode === 'pomodoro') setSeconds(prefs.defaultPomodoroWork);
    if (mode === 'stopwatch') setSeconds(0);
    if (mode === 'focus') setSeconds(50 * 60);
  };

  const switchMode = (m: Mode) => {
    setRunning(false);
    startedAt.current = null;
    setMode(m);
    if (m === 'pomodoro') setSeconds(prefs.defaultPomodoroWork);
    if (m === 'stopwatch') setSeconds(0);
    if (m === 'focus') setSeconds(50 * 60);
  };

  const totalPlanned =
    mode === 'pomodoro' ? prefs.defaultPomodoroWork : mode === 'focus' ? 50 * 60 : 1;
  const progressPct =
    mode === 'stopwatch' ? 100 : Math.min(100, Math.round(((totalPlanned - seconds) / totalPlanned) * 100));

  return (
    <OrbitBackground scheme={scheme}>
      <View style={{ paddingTop: insets.top + 20, paddingHorizontal: 24, flex: 1 }}>
        <Text style={[styles.h1, { color: palette.text }]}>Focus lab</Text>
        <Text style={[styles.sub, { color: palette.textMuted }]}>Pomodoro · stopwatch · deep-focus orbit</Text>

        <View style={styles.modeRow}>
          {(['pomodoro', 'stopwatch', 'focus'] as Mode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => switchMode(m)}
              style={[
                styles.modeChip,
                {
                  borderColor: mode === m ? palette.chartFill : palette.border,
                  backgroundColor: mode === m ? 'rgba(99,102,241,0.15)' : palette.bgElevated,
                },
              ]}>
              <Text style={{ color: palette.text, textTransform: 'capitalize', fontWeight: '600' }}>{m}</Text>
            </Pressable>
          ))}
        </View>

        <GlassCard palette={palette} style={{ marginTop: 28, alignItems: 'center' }}>
          <Animated.View style={[styles.timerWrap, ringStyle]}>
            <Text style={[styles.timer, { color: palette.text }]}>{formatClock(seconds)}</Text>
            <Text style={{ color: palette.textMuted, marginTop: 8 }}>
              {mode === 'stopwatch' ? 'Open-ended' : `${progressPct}% of block`}
            </Text>
          </Animated.View>
          <View style={{ flexDirection: 'row', gap: 16, marginTop: 28 }}>
            <Pressable
              onPress={toggle}
              style={[styles.mainBtn, { backgroundColor: palette.chartFill }]}>
              <FontAwesome name={running ? 'pause' : 'play'} size={22} color={palette.text} />
            </Pressable>
            <Pressable
              onPress={reset}
              style={[styles.mainBtn, { borderWidth: 1, borderColor: palette.border }]}>
              <FontAwesome name="undo" size={20} color={palette.text} />
            </Pressable>
          </View>
        </GlassCard>
      </View>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  sub: { marginTop: 6, fontSize: 15 },
  modeRow: { flexDirection: 'row', gap: 10, marginTop: 22 },
  modeChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: orbitRadii.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  timerWrap: { alignItems: 'center', paddingVertical: 12 },
  timer: { fontSize: 56, fontVariant: ['tabular-nums'], fontWeight: '200', letterSpacing: -2 },
  mainBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
