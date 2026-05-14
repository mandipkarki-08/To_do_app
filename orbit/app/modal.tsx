import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassCard } from '@/components/GlassCard';
import { OrbitBackground } from '@/components/OrbitBackground';
import { useOrbitTheme, useResolvedScheme } from '@/hooks/useOrbitTheme';
import { ensureNotificationPermission } from '@/services/notifications';
import { useOrbitStore } from '@/store/useOrbitStore';
import { orbitRadii } from '@/constants/theme';

export default function SettingsModal() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scheme = useResolvedScheme();
  const palette = useOrbitTheme();
  const prefs = useOrbitStore((s) => s.prefs);
  const appendPrefs = useOrbitStore((s) => s.appendPrefs);
  const exportSnapshot = useOrbitStore((s) => s.exportSnapshot);
  const importSnapshot = useOrbitStore((s) => s.importSnapshot);
  const [importText, setImportText] = useState('');

  const shareExport = async () => {
    const json = exportSnapshot();
    try {
      await Share.share({ message: json, title: 'Orbit export' });
    } catch {
      Alert.alert('Export', 'Could not open share sheet.');
    }
  };

  const runImport = () => {
    try {
      const data = JSON.parse(importText);
      importSnapshot(data);
      Alert.alert('Imported', 'Your Orbit snapshot was restored.');
      setImportText('');
    } catch {
      Alert.alert('Invalid JSON', 'Paste a full export from Orbit.');
    }
  };

  return (
    <OrbitBackground scheme={scheme}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 40,
          gap: 14,
        }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[styles.h1, { color: palette.text }]}>Settings</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={{ color: palette.textMuted, fontSize: 16 }}>Close</Text>
          </Pressable>
        </View>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Appearance</Text>
          <View style={styles.row}>
            {(['system', 'light', 'dark'] as const).map((m) => (
              <Pressable
                key={m}
                onPress={() => appendPrefs({ themeMode: m })}
                style={[
                  styles.chip,
                  {
                    borderColor: prefs.themeMode === m ? palette.chartFill : palette.border,
                    backgroundColor: prefs.themeMode === m ? 'rgba(99,102,241,0.12)' : 'transparent',
                  },
                ]}>
                <Text style={{ color: palette.text, textTransform: 'capitalize' }}>{m}</Text>
              </Pressable>
            ))}
          </View>
        </GlassCard>

        <GlassCard palette={palette}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.text, fontWeight: '600' }}>Notifications</Text>
              <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 4 }}>
                Task reminders & goal horizon nudges
              </Text>
            </View>
            <Switch
              value={prefs.notificationsEnabled}
              onValueChange={async (v) => {
                appendPrefs({ notificationsEnabled: v });
                if (v) await ensureNotificationPermission();
              }}
            />
          </View>
          <View style={[styles.switchRow, { marginTop: 16 }]}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.text, fontWeight: '600' }}>Motivational copy</Text>
              <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 4 }}>
                Extra encouragement in insights
              </Text>
            </View>
            <Switch
              value={prefs.motivationalCopy}
              onValueChange={(v) => appendPrefs({ motivationalCopy: v })}
            />
          </View>
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Data</Text>
          <Text style={{ color: palette.textMuted, fontSize: 13, marginTop: 6 }}>
            Local-first storage with AsyncStorage. Wire Supabase in `services/remoteSync.ts` for
            encrypted cloud sync, then enable auth (Google / Apple / email) via Expo AuthSession.
          </Text>
          <Pressable onPress={shareExport} style={[styles.btn, { marginTop: 14, backgroundColor: palette.chartFill }]}>
            <Text style={[styles.btnText, { color: palette.text }]}>Export JSON</Text>
          </Pressable>
        </GlassCard>

        <GlassCard palette={palette}>
          <Text style={[styles.label, { color: palette.textMuted }]}>Import backup</Text>
          <TextInput
            multiline
            value={importText}
            onChangeText={setImportText}
            placeholder="Paste export JSON"
            placeholderTextColor={palette.textMuted}
            style={[
              styles.importBox,
              { color: palette.text, borderColor: palette.border, marginTop: 10 },
            ]}
          />
          <Pressable onPress={runImport} style={[styles.btn, { marginTop: 12, borderWidth: 1, borderColor: palette.border }]}>
            <Text style={[styles.btnText, { color: palette.text }]}>Import</Text>
          </Pressable>
        </GlassCard>

        <Text style={{ color: palette.textMuted, fontSize: 12, marginTop: 8 }}>
          Home screen widgets (iOS WidgetKit / Android AppWidget) require a custom dev client with
          native modules — scaffold timers in `services/widgetBridge.ts` when you eject or use a
          config plugin.
        </Text>
      </ScrollView>
    </OrbitBackground>
  );
}

const styles = StyleSheet.create({
  h1: { fontSize: 24, fontWeight: '800' },
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 0.4, textTransform: 'uppercase' },
  row: { flexDirection: 'row', gap: 8, marginTop: 12, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: orbitRadii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  btn: { paddingVertical: 14, borderRadius: orbitRadii.md, alignItems: 'center' },
  btnText: { fontWeight: '700' },
  importBox: {
    minHeight: 100,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: orbitRadii.md,
    padding: 12,
    textAlignVertical: 'top',
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
    fontSize: 12,
  },
});
