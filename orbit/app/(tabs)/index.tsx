import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import DraggableFlatList, { ScaleDecorator } from 'react-native-draggable-flatlist';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { OrbitBackground } from '@/components/OrbitBackground';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { rescheduleFromData } from '@/services/notifications';
import { useOrbitStore } from '@/store/useOrbitStore';
import type { Priority, Task } from '@/types/models';
import { orbitRadii } from '@/constants/theme';

const PRIORITY_DOT: Record<Priority, string> = {
  low: '#94A3B8',
  medium: '#38BDF8',
  high: '#F97316',
  urgent: '#EF4444',
};

export default function TasksScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const hydrated = useOrbitStore((s) => s.hydrated);
  const workspaces = useOrbitStore((s) => s.workspaces);
  const activeId = useOrbitStore((s) => s.activeWorkspaceId);
  const setActive = useOrbitStore((s) => s.setActiveWorkspace);
  const tasks = useOrbitStore((s) => s.tasks);
  const orderMap = useOrbitStore((s) => s.taskOrderByWorkspace);
  const toggleDone = useOrbitStore((s) => s.toggleTaskDone);
  const reorderTasks = useOrbitStore((s) => s.reorderTasks);
  const addTask = useOrbitStore((s) => s.addTask);
  const goals = useOrbitStore((s) => s.goals);

  const [draft, setDraft] = useState('');

  const activeWs = workspaces.find((w) => w.id === activeId) ?? workspaces[0];
  const accentPair = activeWs?.theme.gradient;

  const list: Task[] = useMemo(() => {
    const ids = orderMap[activeId] ?? [];
    return ids.map((id) => tasks[id]).filter(Boolean);
  }, [orderMap, activeId, tasks]);

  useEffect(() => {
    if (!hydrated) return;
    void rescheduleFromData(Object.values(tasks), Object.values(goals));
  }, [hydrated, tasks, goals]);

  const onDragEnd = useCallback(
    ({ data }: { data: Task[] }) => {
      reorderTasks(
        activeId,
        data.map((t) => t.id)
      );
    },
    [activeId, reorderTasks]
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: { item: Task; drag: () => void; isActive: boolean }) => (
      <ScaleDecorator>
        <Pressable
          onLongPress={drag}
          disabled={isActive}
          onPress={() => router.push(`/task/${item.id}`)}
          style={({ pressed }) => [
            styles.row,
            {
              opacity: isActive ? 0.85 : 1,
              transform: [{ scale: isActive ? 1.02 : 1 }],
              backgroundColor: pressed ? 'rgba(99,102,241,0.08)' : 'transparent',
            },
          ]}>
          <Pressable
            onPress={() => toggleDone(item.id)}
            style={[styles.check, { borderColor: item.color }]}
            hitSlop={8}>
            {item.done ? <FontAwesome name="check" size={14} color={item.color} /> : null}
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text
              style={[styles.taskTitle, { color: palette.text }, item.done && styles.taskDone]}
              numberOfLines={2}>
              {item.title}
            </Text>
            <View style={styles.metaRow}>
              <View style={[styles.dot, { backgroundColor: PRIORITY_DOT[item.priority] }]} />
              {item.tags.slice(0, 2).map((tag) => (
                <Text key={tag} style={[styles.tag, { color: palette.textMuted }]}>
                  #{tag}
                </Text>
              ))}
              {item.recurrence.type !== 'none' ? (
                <Text style={[styles.tag, { color: palette.textMuted }]}>↻</Text>
              ) : null}
            </View>
          </View>
          <FontAwesome name="bars" size={16} color={palette.textMuted} style={{ padding: 8 }} />
        </Pressable>
      </ScaleDecorator>
    ),
    [palette.text, palette.textMuted, router, toggleDone]
  );

  return (
    <OrbitBackground scheme={scheme} accentPair={accentPair}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <View>
            <Text style={[styles.brand, { color: palette.textMuted }]}>ORBIT</Text>
            <Text style={[styles.h1, { color: palette.text }]}>Command center</Text>
          </View>
          <Pressable onPress={() => router.push('/modal')} style={styles.gear}>
            <FontAwesome name="cog" size={22} color={palette.text} />
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.wsScroll}
          keyboardShouldPersistTaps="handled">
          {workspaces.map((w) => {
            const active = w.id === activeId;
            return (
              <Pressable
                key={w.id}
                onPress={() => setActive(w.id)}
                style={[
                  styles.wsChip,
                  {
                    borderColor: active ? w.theme.accent : palette.border,
                    backgroundColor: active ? `${w.theme.accent}22` : palette.bgElevated,
                  },
                ]}>
                <Text style={styles.wsIcon}>{w.icon}</Text>
                <Text style={[styles.wsLabel, { color: palette.text }]}>{w.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <GlassCard palette={palette} style={{ marginHorizontal: 16, marginBottom: 12, paddingVertical: 12 }}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Drop a new task…"
            placeholderTextColor={palette.textMuted}
            onSubmitEditing={() => {
              const t = draft.trim();
              if (!t) return;
              addTask({ title: t, workspaceId: activeId, color: activeWs.theme.accent });
              setDraft('');
            }}
            style={[styles.input, { color: palette.text }]}
            returnKeyType="done"
          />
        </GlassCard>

        <DraggableFlatList
          data={list}
          keyExtractor={(item) => item.id}
          onDragEnd={onDragEnd}
          containerStyle={{ flex: 1, paddingHorizontal: 8 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
          renderItem={renderItem}
        />
      </KeyboardAvoidingView>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { fontSize: 11, letterSpacing: 3, fontWeight: '700' },
  h1: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6, marginTop: 2 },
  gear: { padding: 10, borderRadius: orbitRadii.md },
  wsScroll: { paddingHorizontal: 16, gap: 10, paddingVertical: 12 },
  wsChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: orbitRadii.xl,
    borderWidth: StyleSheet.hairlineWidth,
  },
  wsIcon: { fontSize: 18 },
  wsLabel: { fontWeight: '600', fontSize: 14 },
  input: { fontSize: 16, paddingVertical: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: orbitRadii.md,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: { fontSize: 16, fontWeight: '600' },
  taskDone: { textDecorationLine: 'line-through', opacity: 0.55 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  tag: { fontSize: 12 },
});
