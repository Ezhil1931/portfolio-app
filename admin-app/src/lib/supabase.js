import { AppState, Platform } from 'react-native';
import { createClient } from '@supabase/supabase-js';
import storage from './storage';

// Same project as the website. The publishable key is safe to ship:
// Row Level Security (see ../sql.txt) only lets the owner account write.
const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://imzqazkjfbexwtygnqtv.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_1WmpwsL0tZ73FMZR-SJZ8g_pwmPW1iz';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Only refresh the session while the app is in the foreground (mobile)
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
