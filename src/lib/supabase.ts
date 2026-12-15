import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { polyfillWebCrypto } from 'expo-standard-web-crypto';
import { AppState } from 'react-native';
import { AppConfig, isSupabaseConfigured } from '@/lib/config';

const FALLBACK_URL = 'http://localhost:54321';
const FALLBACK_KEY = 'dompetku-placeholder-anon-key';

polyfillWebCrypto();

export const supabase = createClient(
  isSupabaseConfigured ? AppConfig.supabaseUrl : FALLBACK_URL,
  isSupabaseConfigured ? AppConfig.supabaseKey : FALLBACK_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  },
);

AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});
