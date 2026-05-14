import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { OrbitBackground } from '@/components/OrbitBackground';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { generateRoadmap, overloadHeuristic } from '@/services/aiCoach';
import { useOrbitStore } from '@/store/useOrbitStore';
import { orbitRadii } from '@/constants/theme';

export default function CoachScreen() {
  const insets = useSafeAreaInsets();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const tasks = useOrbitStore((s) => s.tasks);
  const [prompt, setPrompt] = useState('Learn machine learning in 9 months');
  const [roadmap, setRoadmap] = useState<ReturnType<typeof generateRoadmap> | null>(null);

  const overload = useMemo(() => {
    const open = Object.values(tasks).filter((t) => !t.done);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const dueToday = open.filter((t) => t.dueAt && t.dueAt >= start.getTime() && t.dueAt < start.getTime() + 86400000);
    return overloadHeuristic(open.length, dueToday.length);
  }, [tasks]);

  return (
    <OrbitBackground scheme={scheme}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 120,
          gap: 14,
        }}>
        <Text style={[styles.h1, { color: palette.text }]}>Orbit Coach</Text>
        <Text style={[styles.sub, { color: palette.textMuted }]}>
          On-device planning — connect an LLM API later for richer prose.
        </Text>

        {overload ? (
          <GlassCard palette={palette}>
            <Text style={{ color: palette.warn, fontWeight: '600' }}>{overload}</Text>
          </GlassCard>
        ) : null}

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Goal or intention</Text>
          <TextInput
            multiline
            value={prompt}
            onChangeText={setPrompt}
            style={[styles.input, { color: palette.text }]}
            placeholder="Describe what you want to achieve…"
            placeholderTextColor={palette.textMuted}
          />
          <Pressable
            onPress={() => setRoadmap(generateRoadmap(prompt))}
            style={[styles.cta, { backgroundColor: palette.chartFill }]}>
            <Text style={[styles.ctaText, { color: palette.text }]}>Generate roadmap</Text>
          </Pressable>
        </GlassCard>

        {roadmap ? (
          <>
            <GlassCard palette={palette}>
              <Text style={{ color: palette.text, fontWeight: '700', fontSize: 16 }}>{roadmap.summary}</Text>
              <Text style={{ color: palette.textMuted, marginTop: 8 }}>
                Estimated arc: {roadmap.estimatedWeeks} weeks
              </Text>
            </GlassCard>
            {roadmap.phases.map((p, i) => (
              <GlassCard key={i} palette={palette}>
                <Text style={{ color: palette.text, fontSize: 17, fontWeight: '700' }}>
                  {i + 1}. {p.title}{' '}
                  <Text style={{ color: palette.textMuted, fontWeight: '500' }}>({p.durationWeeks}w)</Text>
                </Text>
                {p.bullets.map((b) => (
                  <Text key={b} style={{ color: palette.textMuted, marginTop: 8, lineHeight: 20 }}>
                    • {b}
                  </Text>
                ))}
              </GlassCard>
            ))}
            <GlassCard palette={palette}>
              <Text style={{ color: palette.text, fontWeight: '700', marginBottom: 8 }}>Weekly milestones</Text>
              {roadmap.weeklyMilestones.map((w) => (
                <Text key={w} style={{ color: palette.textMuted, marginTop: 6 }}>
                  {w}
                </Text>
              ))}
            </GlassCard>
            <GlassCard palette={palette}>
              <Text style={{ color: palette.text, fontWeight: '700', marginBottom: 8 }}>Daily habits</Text>
              {roadmap.dailyHabits.map((d) => (
                <Text key={d} style={{ color: palette.textMuted, marginTop: 6 }}>
                  • {d}
                </Text>
              ))}
            </GlassCard>
          </>
        ) : null}
      </ScrollView>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  sub: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  input: { marginTop: 10, minHeight: 80, fontSize: 16, textAlignVertical: 'top' },
  cta: { marginTop: 16, paddingVertical: 14, borderRadius: orbitRadii.md, alignItems: 'center' },
  ctaText: { fontWeight: '700', fontSize: 16 },
});
