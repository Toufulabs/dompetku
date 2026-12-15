This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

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

## Auth (Supabase + Google)

- Login memakai OAuth via `expo-web-browser` (`signInWithOAuth` → `openAuthSessionAsync`), bukan Google Sign-In native, jadi tidak butuh `GOOGLE_WEB_CLIENT_ID` di aplikasi. Client ID/Secret hanya ada di Supabase → Providers → Google.
- Redirect URL disusun `src/lib/auth-redirect.ts`, **jangan** pakai `Linking.createURL()` langsung: di Expo Go SDK 58 fungsi itu mengembalikan skema custom (`expo.scheme`) sehingga browser tidak bisa kembali ke aplikasi. Di Expo Go URL harus `exp://<host>/--/auth/callback`.
- URL tersebut wajib terdaftar di Supabase → Authentication → URL Configuration → Redirect URLs; kalau tidak, Supabase membuang sesi dan pengguna kembali ke layar login.
- `Constants.executionEnvironment` bernilai `"bare"` di Expo Go SDK 58 — gunakan `Constants.expoGoConfig` sebagai penanda berjalan di Expo Go.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Konvensi kode proyek (wajib diikuti)

Semua komentar/tag di dalam kode ditulis bahasa Indonesia (istilah teknis seperti hook, query, entity dibiarkan apa adanya).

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
```

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
