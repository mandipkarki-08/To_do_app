/**
 * Wire `@supabase/supabase-js` here with EXPO_PUBLIC_SUPABASE_URL / KEY for cloud sync.
 * This stub keeps the app fully offline-capable until credentials exist.
 */

export const remoteSync = {
  enabled: false as boolean,
  async pushLocal(): Promise<void> {
    /* no-op */
  },
  async pullRemote(): Promise<void> {
    /* no-op */
  },
};
