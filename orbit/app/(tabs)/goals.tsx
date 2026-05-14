import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { OrbitBackground } from '@/components/OrbitBackground';
import { ProgressRing } from '@/components/ProgressRing';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { orbitRadii } from '@/constants/theme';

export default function GoalsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const activeId = useOrbitStore((s) => s.activeWorkspaceId);
  const goals = useOrbitStore((s) => s.goals);
  const order = useOrbitStore((s) => s.goalOrderByWorkspace[activeId] ?? []);
  const addGoal = useOrbitStore((s) => s.addGoal);
  const [draft, setDraft] = useState('');

  const list = useMemo(() => order.map((id) => goals[id]).filter(Boolean), [order, goals]);

  return (
    <OrbitBackground scheme={scheme}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 120,
          gap: 14,
        }}>
        <Text style={[styles.h1, { color: palette.text }]}>Long-term orbit</Text>
        <Text style={[styles.sub, { color: palette.textMuted }]}>
          Milestones, countdowns, and consistency — all scoped to your active workspace.
        </Text>

        <GlassCard palette={palette}>
          <TextInput
            placeholder="New goal (e.g. Save $10,000)"
            placeholderTextColor={palette.textMuted}
            value={draft}
            onChangeText={setDraft}
            style={{ color: palette.text, fontSize: 16 }}
            onSubmitEditing={() => {
              const t = draft.trim();
              if (!t) return;
              const deadline = Date.now() + 86400000 * 90;
              addGoal({ title: t, workspaceId: activeId, deadlineAt: deadline });
              setDraft('');
            }}
          />
        </GlassCard>

        {list.map((g) => {
          const span = g.deadlineAt - g.startAt;
          const elapsed = Date.now() - g.startAt;
          const timelinePct = span > 0 ? Math.min(100, Math.round((elapsed / span) * 100)) : 0;
          return (
            <Pressable key={g.id} onPress={() => router.push(`/goal/${g.id}`)}>
              <GlassCard palette={palette}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 26 }}>{g.icon}</Text>
                  <FontAwesome name="angle-right" size={22} color={palette.textMuted} />
                </View>
                <Text style={[styles.goalTitle, { color: palette.text }]}>{g.title}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 16 }}>
                  <ProgressRing
                    size={100}
                    stroke={8}
                    progress={g.progress}
                    palette={palette}
                    label={`${g.progress}%`}
                    sublabel="progress"
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.textMuted, fontSize: 13 }}>
                      Timeline {timelinePct}% elapsed
                    </Text>
                    <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 6 }}>
                      {Math.round(g.totalMinutesInvested / 60)}h invested · streak {g.streak}
                    </Text>
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          );
        })}
      </ScrollView>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.6 },
  sub: { fontSize: 15, lineHeight: 22, marginTop: 6 },
  goalTitle: { fontSize: 20, fontWeight: '700', marginTop: 8 },
});
