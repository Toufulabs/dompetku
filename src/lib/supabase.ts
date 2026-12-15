import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { polyfillWebCrypto } from 'expo-standard-web-crypto';
import { AppState } from 'react-native';
import { AppConfig, isSupabaseConfigured } from '@/lib/config';

/**
 * Client Supabase tunggal untuk seluruh aplikasi.
 * Kalau .env belum diisi, client tetap dibuat dengan nilai placeholder supaya
 * aplikasi tidak crash saat start; layar login akan menampilkan panduan setup.
 */
const FALLBACK_URL = 'http://localhost:54321';
const FALLBACK_KEY = 'dompetku-placeholder-anon-key';

// Hermes tidak menyediakan crypto.getRandomValues; polyfill ini membuat PKCE
// verifier memakai sumber acak native, bukan Math.random.
// Catatan: crypto.subtle tetap tidak tersedia, jadi auth-js memakai
// code_challenge_method "plain" (sah menurut RFC 7636 dan diterima Supabase).
polyfillWebCrypto();

export const supabase = createClient(
  isSupabaseConfigured ? AppConfig.supabaseUrl : FALLBACK_URL,
  isSupabaseConfigured ? AppConfig.supabaseKey : FALLBACK_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      // Deep link OAuth ditangani manual lewat expo-web-browser.
      detectSessionInUrl: false,
      flowType: 'pkce',
    },
  },
);

// Token hanya di-refresh saat aplikasi aktif untuk menghemat baterai.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});
