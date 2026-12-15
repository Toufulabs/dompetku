import Constants from 'expo-constants';
import * as Linking from 'expo-linking';

const CALLBACK_PATH = 'auth/callback';

/**
 * URL yang dipakai Supabase untuk mengembalikan sesi OAuth.
 *
 * Expo Go tidak menerima skema custom aplikasi, dan sejak SDK 58
 * `Linking.createURL()` justru mengembalikan skema custom (`dompetkurn://…`)
 * karena `expo.scheme` sudah dikonfigurasi. Akibatnya browser mentok di
 * halaman terakhir tanpa bisa kembali ke aplikasi. Karena itu di Expo Go URL
 * disusun manual memakai host dev server: `exp://<host>/--/auth/callback`.
 *
 * `Constants.expoGoConfig` hanya terisi saat aplikasi berjalan di Expo Go,
 * jadi aman dipakai sebagai penanda: di development build nilainya null dan
 * skema custom tetap yang dipakai.
 *
 * URL hasil fungsi ini wajib terdaftar di Supabase → Authentication →
 * URL Configuration → Redirect URLs.
 */
export const getOAuthCallbackUrl = (): string => {
  const expoGoHost =
    Constants.expoGoConfig?.debuggerHost ?? Constants.expoConfig?.hostUri ?? null;

  if (Constants.expoGoConfig && expoGoHost) {
    return `exp://${expoGoHost}/--/${CALLBACK_PATH}`;
  }

  return Linking.createURL(CALLBACK_PATH);
};
