import { useColorScheme } from '@/components/useColorScheme';
import { useOrbitStore } from '@/store/useOrbitStore';
import { paletteFor, type OrbitPalette } from '@/constants/theme';

export function useOrbitTheme(): OrbitPalette {
  const system = useColorScheme();
  const mode = useOrbitStore((s) => s.prefs.themeMode);
  const scheme = mode === 'system' ? system : mode === 'dark' ? 'dark' : 'light';
  return paletteFor(scheme);
}

export function useResolvedScheme(): 'light' | 'dark' {
  const system = useColorScheme();
  const mode = useOrbitStore((s) => s.prefs.themeMode);
  return mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode === 'dark' ? 'dark' : 'light';
}
