# Dompetku (React Native)

Rebuild aplikasi Flutter Dompetku (pencatat pemasukan/pengeluaran bulanan) ke Expo + React Native.
Fitur: login Google (Supabase Auth), dashboard ringkasan per periode, CRUD transaksi dengan filter,
kelola kategori & periode, serta preferensi tema.

## Stack

- Expo SDK 58 + Expo Router (file-based routing, typed routes)
- NativeWind v4 (Tailwind CSS) + dark mode berbasis `class`
- TanStack Query untuk server state, zustand untuk client state
- Supabase (`@supabase/supabase-js` + AsyncStorage) untuk auth & data
- `react-native-svg` untuk donut chart, `expo-linear-gradient` untuk kartu saldo

## Setup

1. Install dependensi

   ```bash
   npm install
   ```

2. Salin konfigurasi dan isi nilainya

   ```bash
   cp .env.example .env
   ```

   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publishable/anon key)

   Nilai ini bukan rahasia (ikut terbundel), proteksi data tetap lewat RLS Supabase.

3. Skema database: pakai migrasi dari repo Flutter (`supabase/migrations/*.sql`):
   `profiles`, `categories`, `transactions`, `monthly_settings`, `periods` + RLS.

4. Supabase Dashboard → Authentication → Providers → Google: aktifkan provider.

5. Supabase Dashboard → Authentication → **URL Configuration** → Redirect URLs:

   - `dompetkurn://auth/callback` — untuk development build / production
   - `exp://<host>:<port>/--/auth/callback` — untuk Expo Go, contoh
     `exp://172.20.43.205:8081/--/auth/callback`

   Nilai `exp://` harus sama persis dengan yang dipakai app. Di Expo Go SDK 58,
   `Linking.createURL()` mengembalikan skema custom (`dompetkurn://…`) walau app
   dijalankan di Expo Go — karena itu `src/lib/auth-redirect.ts` menyusun URL
   `exp://<host>/--/auth/callback` secara eksplisit. Cek URL yang dipakai di
   pesan error login bila gagal.

5. Jalankan

   ```bash
   npx expo start
   ```

## Perintah

```bash
npx expo start        # dev server
npx tsc --noEmit      # typecheck
npx expo lint         # lint (sekaligus aturan urutan import)
npx expo lint --fix   # rapikan otomatis
npx expo export -p android   # cek bundling produksi
```

## Struktur singkat

```
src/app/          route: index (gerbang auth), login, auth/callback, (tabs)/*, transaction/new, transaction/[id]
src/components/   UI kit (ui/), widget dashboard, transaksi, kategori, periode, chart
src/hooks/        use-auth, use-theme, use-categories, use-periods, use-transactions, use-summary
src/services/     akses Supabase per entitas
src/stores/       zustand: auth, preferences, selected-period, toast, confirm
src/lib/          config, supabase, theme, format, errors, api client, finance/summary
src/types/        tipe domain (Category, Transaction, Period, MonthlySummary, ...)
```

Konvensi penulisan kode (urutan import, arrow function, penempatan type, styling) ada di `AGENTS.md`.

## Release (GitHub Actions)

Workflow `.github/workflows/mobile-release.yml` jalan saat tag `v*` di-push:

```bash
git tag v1.0.0
git push origin v1.0.0
```

Job di dalamnya:

1. `build-android` (ubuntu) - `expo prebuild --platform android` lalu
   `./gradlew assembleRelease` dengan keystore sendiri (config plugin
   `plugins/with-release-signing.js`) -> `dompetku-v1.0.0.apk`.
2. `build-ios` (macos) - `expo prebuild --platform ios`, `pod install`, lalu
   `xcodebuild` archive + export -> `dompetku-v1.0.0.ipa`. Kalau secret
   sertifikat iOS belum diisi, job ini membuat `dompetku-v1.0.0-unsigned.ipa`
   (perlu di-sign ulang untuk dipasang di perangkat).
3. `release` - menggabungkan artifact dan membuat GitHub Release dengan nama tag.

Versi `app.json` & `package.json` disamakan dengan tag saat build.

### Keystore Android (dibuat sekali, simpan baik-baik)

```bash
keytool -genkeypair -v -storetype PKCS12 \
  -keystore dompetku-release.keystore -alias dompetku \
  -keyalg RSA -keysize 2048 -validity 10000

base64 -w 0 dompetku-release.keystore > keystore.b64
```

File `.jks/.keystore/.b64/.p12` sudah di-ignore git; jangan pernah di-commit.

### GitHub Secrets (Settings -> Secrets and variables -> Actions)

Android:
- `ANDROID_KEYSTORE_BASE64` - isi file `keystore.b64`
- `ANDROID_KEYSTORE_PASSWORD` - password keystore
- `ANDROID_KEY_ALIAS` - alias key (contoh: `dompetku`)
- `ANDROID_KEY_PASSWORD` - password key (PKCS12: sama dengan password keystore)

iOS (opsional; butuh Apple Developer Program):
- `IOS_CERTIFICATE_BASE64` - sertifikat distribution `.p12` yang di-base64
- `IOS_CERTIFICATE_PASSWORD` - password `.p12`
- `IOS_PROVISIONING_PROFILE_BASE64` - file `.mobileprovision` yang di-base64
- `IOS_TEAM_ID` - Apple Team ID
- `IOS_EXPORT_METHOD` - `ad-hoc` (default), `development`, atau `app-store-connect`

Umum:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

### Build lokal (opsional)

```bash
cp dompetku-release.keystore android/app/release.keystore
cd android
ANDROID_KEYSTORE_PATH=release.keystore \
ANDROID_KEYSTORE_PASSWORD=xxx ANDROID_KEY_ALIAS=dompetku ANDROID_KEY_PASSWORD=xxx \
  ./gradlew assembleRelease
```
