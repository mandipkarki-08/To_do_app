import FontAwesome from '@expo/vector-icons/FontAwesome';
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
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
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { useOrbitStore } from '@/store/useOrbitStore';
import type { Priority, Recurrence } from '@/types/models';
import { orbitRadii } from '@/constants/theme';

const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'urgent'];

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const task = useOrbitStore((s) => (id ? s.tasks[id] : undefined));
  const updateTask = useOrbitStore((s) => s.updateTask);
  const removeTask = useOrbitStore((s) => s.removeTask);
  const addSubtask = useOrbitStore((s) => s.addSubtask);
  const toggleSubtask = useOrbitStore((s) => s.toggleSubtask);

  const [subDraft, setSubDraft] = useState('');

  if (!task) {
    return (
      <OrbitBackground scheme={scheme}>
        <View style={[styles.center, { paddingTop: insets.top }]}>
          <Text style={{ color: palette.text }}>Task not found</Text>
          <Pressable onPress={() => router.back()} style={{ marginTop: 16 }}>
            <Text style={{ color: palette.textMuted }}>Go back</Text>
          </Pressable>
        </View>
      </OrbitBackground>
    );
  }

  const setRecurrence = (r: Recurrence) => updateTask(task.id, { recurrence: r });

  const pickFile = async () => {
    const res = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true });
    if (res.canceled) return;
    const uris = res.assets.map((a) => a.uri);
    updateTask(task.id, { attachmentUris: [...task.attachmentUris, ...uris] });
  };

  return (
    <OrbitBackground scheme={scheme}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 20,
          gap: 14,
        }}>
        <View style={styles.topRow}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <FontAwesome name="chevron-left" size={20} color={palette.text} />
          </Pressable>
          <Pressable
            onPress={() => {
              Alert.alert('Delete task?', task.title, [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    removeTask(task.id);
                    router.back();
                  },
                },
              ]);
            }}>
            <FontAwesome name="trash" size={18} color={palette.danger} />
          </Pressable>
        </View>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Title</Text>
          <TextInput
            value={task.title}
            onChangeText={(t) => updateTask(task.id, { title: t })}
            style={[styles.titleInput, { color: palette.text }]}
          />
          <Text style={[styles.label, { color: palette.textMuted, marginTop: 14 }]}>Notes</Text>
          <TextInput
            value={task.notes}
            onChangeText={(t) => updateTask(task.id, { notes: t })}
            multiline
            style={[styles.bodyInput, { color: palette.text }]}
            placeholder="Context, links, energy notes…"
            placeholderTextColor={palette.textMuted}
          />
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Priority</Text>
          <View style={styles.pRow}>
            {PRIORITIES.map((p) => (
              <Pressable
                key={p}
                onPress={() => updateTask(task.id, { priority: p })}
                style={[
                  styles.pChip,
                  {
                    borderColor: task.priority === p ? task.color : palette.border,
                    backgroundColor: task.priority === p ? `${task.color}22` : 'transparent',
                  },
                ]}>
                <Text style={{ color: palette.text, textTransform: 'capitalize', fontSize: 13 }}>{p}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.label, { color: palette.textMuted, marginTop: 14 }]}>Est. minutes</Text>
          <TextInput
            keyboardType="number-pad"
            value={task.estimatedMinutes != null ? String(task.estimatedMinutes) : ''}
            onChangeText={(t) =>
              updateTask(task.id, { estimatedMinutes: t ? parseInt(t, 10) || null : null })
            }
            style={[styles.bodyInput, { color: palette.text }]}
          />
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Recurrence</Text>
          <View style={styles.pRow}>
            {(['none', 'daily', 'weekly'] as const).map((key) => (
              <Pressable
                key={key}
                onPress={() => {
                  if (key === 'none') setRecurrence({ type: 'none' });
                  if (key === 'daily') setRecurrence({ type: 'daily' });
                  if (key === 'weekly') setRecurrence({ type: 'weekly', weekday: new Date().getDay() });
                }}
                style={[
                  styles.pChip,
                  {
                    borderColor: task.recurrence.type === key ? task.color : palette.border,
                  },
                ]}>
                <Text style={{ color: palette.text, fontSize: 13 }}>{key}</Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard palette={palette}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={[styles.h2, { color: palette.text }]}>Attachments</Text>
            <Pressable onPress={pickFile} style={styles.attachBtn}>
              <FontAwesome name="paperclip" size={16} color={palette.text} />
            </Pressable>
          </View>
          {task.attachmentUris.length === 0 ? (
            <Text style={{ color: palette.textMuted, marginTop: 8 }}>No files yet.</Text>
          ) : (
            task.attachmentUris.map((u) => (
              <Text key={u} numberOfLines={1} style={{ color: palette.textMuted, marginTop: 4 }}>
                {u.split('/').pop()}
              </Text>
            ))
          )}
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.h2, { color: palette.text }]}>Subtasks</Text>
          {task.subtasks.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => toggleSubtask(task.id, s.id)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }}>
              <FontAwesome
                name={s.done ? 'check-square' : 'square-o'}
                size={20}
                color={s.done ? palette.success : palette.textMuted}
              />
              <Text
                style={[
                  { color: palette.text, fontSize: 16, flex: 1 },
                  s.done && { textDecorationLine: 'line-through', opacity: 0.55 },
                ]}>
                {s.title}
              </Text>
            </Pressable>
          ))}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <TextInput
              value={subDraft}
              onChangeText={setSubDraft}
              placeholder="New subtask"
              placeholderTextColor={palette.textMuted}
              style={[styles.bodyInput, { flex: 1, color: palette.text }]}
              onSubmitEditing={() => {
                if (!subDraft.trim()) return;
                addSubtask(task.id, subDraft.trim());
                setSubDraft('');
              }}
            />
          </View>
        </GlassCard>
      </ScrollView>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  titleInput: { marginTop: 6, fontSize: 22, fontWeight: '800', letterSpacing: -0.3 },
  bodyInput: { marginTop: 6, fontSize: 16, minHeight: 40 },
  h2: { fontSize: 18, fontWeight: '700' },
  pRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  pChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: orbitRadii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  attachBtn: { padding: 8, borderRadius: orbitRadii.sm, borderWidth: StyleSheet.hairlineWidth, borderColor: '#8883' },
});
