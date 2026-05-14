import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { OrbitBackground } from '@/components/OrbitBackground';
import { ProgressRing } from '@/components/ProgressRing';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { orbitRadii } from '@/constants/theme';

function formatRemaining(deadline: number) {
  const ms = deadline - Date.now();
  if (ms <= 0) return 'Complete';
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  return `${d}d ${h}h`;
}

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const goal = useOrbitStore((s) => (id ? s.goals[id] : undefined));
  const updateGoal = useOrbitStore((s) => s.updateGoal);
  const toggleMilestone = useOrbitStore((s) => s.toggleMilestone);
  const bumpGoalProgress = useOrbitStore((s) => s.bumpGoalProgress);

  const [title, setTitle] = useState(goal?.title ?? '');
  const [desc, setDesc] = useState(goal?.description ?? '');

  const pctTime = useMemo(() => {
    if (!goal) return 0;
    const span = goal.deadlineAt - goal.startAt;
    if (span <= 0) return 100;
    const elapsed = Date.now() - goal.startAt;
    return Math.min(100, Math.max(0, Math.round((elapsed / span) * 100)));
  }, [goal]);

  if (!goal) {
    return (
      <OrbitBackground scheme={scheme}>
        <View style={[styles.center, { paddingTop: insets.top }]}>
          <Text style={{ color: palette.text }}>Goal not found</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: palette.textMuted }}>Go back</Text>
          </Pressable>
        </View>
      </OrbitBackground>
    );
  }

  const investedHours = Math.round(goal.totalMinutesInvested / 60);

  return (
    <OrbitBackground scheme={scheme} accentPair={[goal.accentColor, '#312E81']}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 20,
          gap: 16,
        }}>
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <FontAwesome name="chevron-left" size={20} color={palette.text} />
          </Pressable>
          <Text style={{ fontSize: 28 }}>{goal.icon}</Text>
        </View>

        <View style={{ alignItems: 'center', marginVertical: 8 }}>
          <ProgressRing
            progress={goal.progress}
            palette={palette}
            label={`${goal.progress}%`}
            sublabel="momentum"
          />
          <Text style={[styles.countdown, { color: palette.textMuted }]}>
            {formatRemaining(goal.deadlineAt)} remaining · {pctTime}% timeline elapsed
          </Text>
        </View>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            onBlur={() => updateGoal(goal.id, { title: title.trim() || goal.title })}
            style={[styles.input, { color: palette.text }]}
          />
          <Text style={[styles.label, { color: palette.textMuted, marginTop: 12 }]}>Story</Text>
          <TextInput
            value={desc}
            onChangeText={setDesc}
            multiline
            onBlur={() => updateGoal(goal.id, { description: desc })}
            style={[styles.input, { color: palette.text, minHeight: 72 }]}
          />
          <View style={styles.rowBtns}>
            <Pressable
              style={[styles.btn, { borderColor: palette.border }]}
              onPress={() => bumpGoalProgress(goal.id, -5)}>
              <Text style={{ color: palette.text }}>-5%</Text>
            </Pressable>
            <Pressable
              style={[styles.btn, { borderColor: palette.border }]}
              onPress={() => bumpGoalProgress(goal.id, 5)}>
              <Text style={{ color: palette.text }}>+5%</Text>
            </Pressable>
          </View>
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.h2, { color: palette.text }]}>Time orbit</Text>
          <Text style={[styles.meta, { color: palette.textMuted }]}>
            {investedHours}h invested · streak {goal.streak} · daily tiles below aggregate focus time
          </Text>
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.h2, { color: palette.text }]}>Milestones</Text>
          {goal.milestones.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => toggleMilestone(goal.id, m.id)}
              style={styles.msRow}>
              <FontAwesome
                name={m.done ? 'check-circle' : 'circle-o'}
                size={20}
                color={m.done ? palette.success : palette.textMuted}
              />
              <Text
                style={[
                  styles.msText,
                  { color: palette.text },
                  m.done && { textDecorationLine: 'line-through', opacity: 0.55 },
                ]}>
                {m.title}
              </Text>
            </Pressable>
          ))}
        </GlassCard>
      </ScrollView>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  countdown: { marginTop: 12, fontSize: 13, textAlign: 'center' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  input: { marginTop: 6, fontSize: 17, fontWeight: '600' },
  h2: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  meta: { fontSize: 14, lineHeight: 20 },
  rowBtns: { flexDirection: 'row', gap: 12, marginTop: 16 },
  btn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: orbitRadii.md,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  msRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  msText: { fontSize: 16, flex: 1 },
});
