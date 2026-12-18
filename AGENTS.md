This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Status & catatan pengembangan

Baca dan perbarui `docs/PROGRESS.md` sebelum/selesai mengerjakan tugas besar: di situ ada status fitur, keputusan teknis penting (redirect OAuth, splash, ikon, bottom sheet, keyboard, CI, secrets), dan alur rilis. Jangan mengubah keputusan di sana tanpa alasan jelas.

## Lisensi & keterbukaan repo

Repo ini **bukan open source kode**. Yang dibagikan secara publik hanya **aplikasi hasil build** (APK di GitHub Releases) dan dokumentasinya; kode sumber bersifat proprietary (`LICENSE`, `package.json → license: UNLICENSED`).

- Jangan mengganti `LICENSE` menjadi lisensi open source (MIT/Apache/GPL) dan jangan menambahkan klaim "open source" di README/dokumen.
- Jangan menyalin kode dari repo lain tanpa cek lisensinya, dan jangan menambah dependency yang kompatibilitas lisensinya tidak jelas.
- Jaga dokumentasi publik (README, dokumen di `docs/`): jangan pernah menulis nilai secret, URL internal, email pribadi, atau detail keamanan.


## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Auth (backend Go + Google)

- Login memakai Google OAuth lewat backend Go: aplikasi membuka
  `GET /api/v1/auth/google/start?redirect_uri=<callback app>` dengan `expo-web-browser`
  (`openAuthSessionAsync`), lalu backend redirect balik ke aplikasi dengan `code` sekali pakai.
- `authService.exchangeLoginCode` menukar code ke `POST /api/v1/auth/exchange` dan menyimpan
  access/refresh token; `apiClient` otomatis refresh saat 401. Backend berada di project
  terpisah `~/Code/Go/dompetku-be` (jangan ditaruh di repo ini).
- Redirect URL disusun `src/lib/auth-redirect.ts`, **jangan** pakai `Linking.createURL()` langsung:
  di Expo Go SDK 58 fungsi itu mengembalikan skema custom (`expo.scheme`) sehingga browser tidak
  bisa kembali ke aplikasi. Di Expo Go URL harus `exp://<host>/--/auth/callback`.
- URL tersebut wajib masuk `OAUTH_ALLOWED_REDIRECTS` di backend dan `GOOGLE_REDIRECT_URL`
  (OAuth client **Web application**) harus didaftarkan persis di Google Cloud Console.
- `Constants.executionEnvironment` bernilai `"bare"` di Expo Go SDK 58 — gunakan
  `Constants.expoGoConfig` sebagai penanda berjalan di Expo Go.
- Ringkasan dashboard diambil dari `GET /api/v1/summary` (backend), bukan dihitung di client.

## Build & rilis (tanpa EAS)

Proyek ini **tidak memakai EAS** (tidak ada `eas.json`). Build dilakukan sendiri lewat
GitHub Actions + Gradle/Xcode hasil `expo prebuild` (Continuous Native Generation).

- Workflow: `.github/workflows/main-release.yml`, trigger push tag `v*`
  (contoh: `git tag v1.1.3 && git push origin v1.1.3`). Tag harus semver `vX.Y.Z`;
  versionCode Android / buildNumber iOS diturunkan otomatis: `major*10000 + minor*100 + patch`.
- Job `build-android` (ubuntu): `expo prebuild --platform android` → `./gradlew assembleRelease`
  (di-retry 3×) → artifact `dompetku-vX.Y.Z.apk` (universal) + `dompetku-vX.Y.Z-<abi>.apk`
  (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`) dari plugin `plugins/with-abi-splits.js`.
  Signing release diatur plugin `plugins/with-release-signing.js` yang membaca env
  `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
  `ANDROID_KEY_PASSWORD`.
- Job `build-ios` sedang di-comment (hold, belum punya Apple Developer Program).
- Job `release`: membuat GitHub Release (nama tag + artifact) lalu mengirim notifikasi Discord
  (`secrets.DISCORD_WEBHOOK_URL`, lampiran hanya jika ukuran ≤ `vars.DISCORD_ATTACH_LIMIT_MB`,
  default 9 MB).
- Jangan commit keystore/sertifikat/`.env`. Daftar lengkap secret, keputusan teknis, dan
  status pengembangan ada di `docs/PROGRESS.md`.
- Cek lokal sebelum push: `npx tsc --noEmit`, `npx expo lint`, dan bila perlu
  `npx expo export -p android` atau `npx expo prebuild --platform android --no-install`
  (hapus folder `android/` lagi setelah cek). Build Gradle lokal butuh JDK 17; JDK 27 di
  mesin ini tidak kompatibel dengan Gradle 9.x.

## Konvensi kode proyek (wajib diikuti)

Kode sengaja ditulis tanpa komentar (permintaan pemilik repo). Kalau terpaksa perlu komentar/tag, tulis dalam bahasa Indonesia (istilah teknis seperti hook, query, entity dibiarkan apa adanya).

### Urutan import (ditegakkan `import/order` di `eslint.config.js`)

1. Import efek samping: `import '@/assets/css/nativewind.css';`
2. Library: `import { Stack } from 'expo-router';`
3. Modul lokal absolut: `import { Card } from '@/components/ui/card';`
4. Modul relatif (`./`, `../`)
5. Terakhir: import khusus tipe (`import type { Transaction } from '@/types';`)

Alphabetical di setiap grup. Jalankan `npx expo lint --fix` untuk merapikan.

### Struktur fungsi

- Gunakan arrow function (`const Foo = () => {}`), bukan `function`/class, kecuali memang diharuskan (mis. default export route memakai `const Screen = () => …` lalu `export default Screen`).
- Di dalam komponen: deklarasikan **variabel dulu, baru function**, lalu `return`.
- Hindari `useEffect` + `setState` untuk sinkronisasi state turunan; cukup nilai turunan langsung atau remount komponen lewat `key` (lihat `CategoryFormSheet`) — aturan React Compiler menandai pola itu sebagai error.

### Type

- Semua type/interface domain ada di `src/types/` (`models.ts`, `api.ts`, `index.ts`).
- Type khusus props boleh dibuat di file komponennya (co-located) selama tidak dipakai lintas fitur.

### Styling

- NativeWind (Tailwind) untuk semua styling komponen: `bg-white dark:bg-slate-900`, `rounded-3xl`, `text-slate-900 dark:text-slate-100`.
- Dark mode memakai strategi `class` → `colorScheme.set()` dari NativeWind (lihat `src/hooks/use-theme.ts`).
- Komponen non-RN (mis. `LinearGradient`) diatur lewat props `style`, bukan `className`.
- Warna untuk SVG/StatusBar ambil dari `src/lib/theme.ts`, bukan hardcode di komponen.

### Data & state

- Server state: TanStack Query. Hook di `src/hooks/`, query key terpusat di `src/lib/query-keys.ts`, akses Supabase hanya lewat `src/services/*.service.ts`.
- Client state: zustand di `src/stores/` (`auth`, `preferences`, `selected-period`, `toast`, `confirm`).
- Error selalu dilempar sebagai `ApiError` dengan pesan siap tampil (`toApiError` di `src/lib/errors.ts`).
- REST di luar Supabase memakai `apiClient` (`src/lib/api/client.ts`); jangan panggil `fetch` langsung dari komponen.

### Struktur folder

```
src/
  app/            # route Expo Router (screen saja)
  components/     # UI reusable: ui/, dashboard/, transactions/, categories/, periods/, charts/
  hooks/          # TanStack Query + hook fitur
  lib/            # config, supabase, theme, format, errors, query client, finance
  providers/      # provider global
  services/       # akses data (Supabase)
  stores/         # zustand
  types/          # type/interface
__tests__/        # semua unit test (mirror src/) + test-utils/ untuk fixture & helper
```

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:android` locally atau build APK lewat workflow (tag `v*`). Catat beda perilaku Expo Go vs APK production di `docs/PROGRESS.md` bila menemukan (mis. keyboard/resize).
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- Jangan menulis komentar di kode; kalau terpaksa, bahasa Indonesia. Jangan menaruh nilai secret atau URL sensitif di README/dokumen publik.
