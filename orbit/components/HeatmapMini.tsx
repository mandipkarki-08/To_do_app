import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { type OrbitPalette } from '@/constants/theme';

/** Last 7×5 days heat from minutes map yyyy-mm-dd -> minutes */
export function HeatmapMini({
  dailyMinutes,
  palette,
}: {
  dailyMinutes: Record<string, number>;
  palette: OrbitPalette;
}) {
  const cells = useMemo(() => {
    const out: { key: string; level: number }[] = [];
    const today = new Date();
    for (let i = 34; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const m = dailyMinutes[key] ?? 0;
      let level = 0;
      if (m > 0) level = 1;
      if (m >= 25) level = 2;
      if (m >= 60) level = 3;
      if (m >= 120) level = 4;
      out.push({ key, level });
    }
    return out;
  }, [dailyMinutes]);

  return (
    <View style={styles.wrap}>
      {cells.map((c) => (
        <View
          key={c.key}
          style={[
            styles.cell,
            {
              backgroundColor:
                c.level === 0
                  ? palette.border
                  : c.level === 1
                    ? 'rgba(99,102,241,0.25)'
                    : c.level === 2
                      ? 'rgba(99,102,241,0.45)'
                      : c.level === 3
                        ? 'rgba(99,102,241,0.65)'
                        : 'rgba(99,102,241,0.9)',
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, maxWidth: 220 },
  cell: { width: 10, height: 10, borderRadius: 3 },
});
