import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { HeatmapMini } from '@/components/HeatmapMini';
import { OrbitBackground } from '@/components/OrbitBackground';
import { ProgressRing } from '@/components/ProgressRing';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { motivationalLine } from '@/services/notifications';
import { useOrbitStore } from '@/store/useOrbitStore';
import type { OrbitPalette } from '@/constants/theme';

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const prefs = useOrbitStore((s) => s.prefs);
  const sessions = useOrbitStore((s) => s.sessions);
  const completed = useOrbitStore((s) => s.completedTaskLog);
  const goals = useOrbitStore((s) => s.goals);
  const tasks = useOrbitStore((s) => s.tasks);

  const monthMs = 30 * 86400000;

  const { focusHours, productivity, completionRate, mergedHeat } = useMemo(() => {
    const now = Date.now();
    const recentSessions = sessions.filter((s) => now - s.startedAt < monthMs);
    const focusSec = recentSessions.reduce((a, s) => a + s.durationSeconds, 0);
    const focusH = Math.round(focusSec / 3600);
    const open = Object.values(tasks).filter((t) => !t.done).length;
    const done = completed.filter((c) => now - c.completedAt < monthMs).length;
    const completionRate = open + done === 0 ? 0 : Math.round((done / (open + done)) * 100);
    const productivity = Math.min(100, Math.round(focusH * 4 + completionRate * 0.35));
    const merged: Record<string, number> = {};
    for (const g of Object.values(goals)) {
      for (const [k, v] of Object.entries(g.dailyMinutes)) {
        merged[k] = (merged[k] ?? 0) + v;
      }
    }
    return { focusHours: focusH, productivity, completionRate, mergedHeat: merged };
  }, [sessions, completed, tasks, goals, monthMs]);

  const goalRates =
    Object.values(goals).length === 0
      ? 0
      : Math.round(
          Object.values(goals).reduce((a, g) => a + g.progress, 0) / Object.values(goals).length
        );

  return (
    <OrbitBackground scheme={scheme}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 120,
          gap: 14,
        }}>
        <Text style={[styles.h1, { color: palette.text }]}>Analytics</Text>
        <Text style={[styles.sub, { color: palette.textMuted }]}>
          {prefs.motivationalCopy ? motivationalLine(focusHours) : 'Productivity pulse across goals and focus blocks.'}
        </Text>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <GlassCard palette={palette} style={{ flex: 1, alignItems: 'center' }}>
            <ProgressRing
              size={108}
              stroke={8}
              progress={productivity}
              palette={palette}
              label={`${productivity}`}
              sublabel="score"
            />
          </GlassCard>
          <GlassCard palette={palette} style={{ flex: 1, gap: 10 }}>
            <Stat label="Focus h / 30d" value={`${focusHours}h`} palette={palette} />
            <Stat label="Task closure" value={`${completionRate}%`} palette={palette} />
            <Stat label="Avg goal %" value={`${goalRates}%`} palette={palette} />
          </GlassCard>
        </View>

        <GlassCard palette={palette}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Consistency heatmap</Text>
          <Text style={[styles.sub, { color: palette.textMuted, marginTop: 4 }]}>
            Aggregated minutes from goals + focus logs (goal time)
          </Text>
          <View style={{ marginTop: 14 }}>
            <HeatmapMini dailyMinutes={mergedHeat} palette={palette} />
          </View>
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Task completion trend</Text>
          <Text style={{ color: palette.textMuted, marginTop: 8 }}>
            {completed.slice(-5).length === 0
              ? 'Complete tasks to see your trail here.'
              : completed
                  .slice(-5)
                  .reverse()
                  .map((c) => `• ${c.title}`)
                  .join('\n')}
          </Text>
        </GlassCard>
      </ScrollView>
    </OrbitBackground>
  );
}

function Stat({ label, value, palette }: { label: string; value: string; palette: OrbitPalette }) {
  return (
    <View>
      <Text style={{ color: palette.textMuted, fontSize: 12 }}>{label}</Text>
      <Text style={{ color: palette.text, fontSize: 20, fontWeight: '700', marginTop: 2 }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  cardTitle: { fontSize: 17, fontWeight: '700' },
});
