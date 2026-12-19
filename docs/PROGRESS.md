# Catatan Pengembangan Dompetku

Dokumen ini adalah titik serah-terima (handoff) untuk siapa pun — manusia atau AI agent —
yang melanjutkan pengembangan repo ini. **Perbarui setiap selesai satu pekerjaan besar.**

## Ringkasan

Dompetku adalah aplikasi mobile pencatat pemasukan/pengeluaran bulanan (multi-periode)
yang dibangun dengan Expo SDK 58 (React Native) + TypeScript, styling NativeWind v4.
Data diambil dari backend REST Go + PostgreSQL (project terpisah di `~/Code/Go/dompetku-be`;
Google OAuth, JWT access token, refresh token rotasi, dan ringkasan dihitung backend).

- Versi aplikasi: lihat `package.json` (`APP_VERSION` di `src/lib/app-info.ts` membaca dari situ).
- Pasangan native: `android.package` = `ios.bundleIdentifier` = `com.dompetku.app`, scheme `dompetkurn`.
- Frontend memakai `EXPO_PUBLIC_API_BASE_URL` (isi alamat backend, tanpa `/api/v1`) dan token disimpan di AsyncStorage lewat `src/lib/token-store.ts`.

## Keterbukaan repo & lisensi

- Repo publik ini **bukan open source kode**: yang dibagikan hanya aplikasi hasil
  build (APK di GitHub Releases) + dokumentasi. Kode sumber proprietary
  (lihat `LICENSE`; `package.json → license: UNLICENSED`).
- `LICENSE` lama (MIT milik Expo dari template) sudah diganti. Catatan: commit lama
  di riwayat git masih memuat file MIT tersebut — GitHub mendeteksi lisensi dari file
  terbaru, tapi kalau mau benar-benar bersih perlu rewrite history (sama seperti
  commit yang menyebut Flutter).
- Jangan menambah lisensi open source (MIT/Apache/GPL) atau klaim "open source" di
  README/dokumen. Jangan pernah menulis nilai secret/email/URL internal di dokumen publik.


## Status terakhir

- Tag/versi terakhir yang ter-build: `v1.2.5` (`37eff7e`); CI Android + notifikasi Discord aktif, iOS dihold.
- Belum di-commit saat catatan ini diperbarui: ABI split (`plugins/with-abi-splits.js`,
  `app.json`, `.github/workflows/main-release.yml`), `docs/PROGRESS.md`, pembaruan `AGENTS.md`.
- ABI split belum terverifikasi lewat build Gradle nyata (JDK lokal tidak cocok dengan
  Gradle 9.4.1) — cek output `app-universal-release.apk` + `app-<abi>-release.apk` di tag berikutnya.

## Yang sudah selesai

- **Auth**: login Google lewat `expo-web-browser` (`openAuthSessionAsync`) ke
  `GET /api/v1/auth/google/start?redirect_uri=...`; backend redirect balik ke app dengan
  `code` sekali pakai, lalu `authService.exchangeLoginCode` memanggil `POST /api/v1/auth/exchange`
  dan menyimpan access/refresh token. `apiClient` otomatis mencoba refresh saat 401.
  Bootstrap sesi di `useAuthBootstrap`, guard redirect di `index.tsx` (ke `/dashboard` atau
  `/login`) dan `(tabs)/_layout.tsx`. Logout memanggil `POST /api/v1/auth/logout` lalu
  membersihkan token lokal.
- **Beranda**: sapaan + logo di header, `PeriodPicker` horizontal (auto-scroll ke periode
  aktif), `BalanceCard` per periode + baris footer **"Total semua periode"** di kartu yang
  sama (selalu tampil, tidak terikat pilihan periode; diambil dari `GET /api/v1/summary`
  lewat `summaryService`, ringkasan dihitung backend),
  `StatCards`, donut `CategoryBreakdown`, `RecentTransactions`, pull-to-refresh.
- **Transaksi**: daftar + search, filter chip Periode/Kategori/Tipe (bottom sheet + option sheet),
  infinite scroll 10 data per halaman (`useInfiniteTransactions`, `onEndReached` → `fetchNextPage`,
  halaman digabung via `pages.flatMap`), form tambah/edit transaksi (modal route), skeleton loading.
  Mutasi transaksi/kategori/periode meng-invalidate cache `transactions` dan `summary`.
- **Kategori & Periode**: kelola (tambah/edit/hapus) lewat layar penuh (`category/new`,
  `category/[id]`, `period/new`, `period/[id]`) seperti form transaksi — bukan bottom sheet
  lagi supaya tidak tertutup keyboard; daftar dipisah per tab.
- **Pengaturan**: kartu profil (avatar/nama/email), tema terang/gelap/sistem, versi aplikasi, logout.
- **UI kit**: `screen`, `app-header`, `card`, `button`, `text-field`, `amount-field`, `select-field`,
  `segmented-control`, `filter-chip`, `option-sheet`, `bottom-sheet`, `date-picker-sheet`,
  `tab-bar` (floating), `fab`, `toast`, `confirm` dialog, `skeleton`.
- **Animasi**: bottom sheet slide + backdrop dim fade (in/out), tab bar & FAB turun saat keyboard terbuka.
- **Loading**: skeleton di dashboard, transaksi, kategori (tidak ada kedipan kosong saat reload).
- **Branding**: ikon app & splash dari `assets/images/logo.png`; splash native via
  `expo-splash-screen` (tanpa splash manual). Background ikon aplikasi (adaptive icon
  Android + `icon.png` full-bleed) `#F8FAFC` (putih abu muda); background layar `bg-slate-50`/`slate-950`.
- **CI**: `.github/workflows/main-release.yml` — push tag `v*` → build APK release
  (Gradle, ABI split: universal + per-ABI) → GitHub Release → notifikasi Discord.
  iOS job di-comment (hold).

## Keputusan teknis penting (jangan diubah tanpa alasan)

1. **Auth & redirect URL OAuth** (`src/lib/auth-redirect.ts`, `src/services/auth.service.ts`):
   - Redirect URI aplikasi: Expo Go `exp://<hostUri>/--/auth/callback` (deteksi via
     `Constants.expoGoConfig`, karena `executionEnvironment` bernilai `"bare"` di Expo Go SDK 58);
     production `dompetkurn://auth/callback` hasil `Linking.createURL('auth/callback')`.
   - Backend harus punya allowlist redirect tersebut di `OAUTH_ALLOWED_REDIRECTS`
     (`dompetkurn://auth/callback,exp://*/--/auth/callback`), dan Google Cloud Console
     OAuth client (tipe **Web application**) harus mendaftarkan `GOOGLE_REDIRECT_URL`
     backend secara persis.
   - `signInWithGoogle` membuka URL `GET /api/v1/auth/google/start?redirect_uri=<callback app>`
     di browser; backend redirect balik ke app dengan `?code=<login_code>` (sekali pakai).
     `exchangeLoginCode` menukar code ke `POST /api/v1/auth/exchange` (di-dedupe shared promise
     per code) dan menyimpan token; layar `/auth/callback` memakai fungsi yang sama untuk deep link.
   - `apiClient` mengirim `Authorization: Bearer <accessToken>`; bila 401, otomatis memanggil
     `POST /api/v1/auth/refresh`, menyimpan token hasil rotasi, lalu mengulang request sekali.
   - Jika testing di HP fisik lewat Expo Go, alamat backend harus bisa diakses dari HP:
     set `EXPO_PUBLIC_API_BASE_URL=http://<IP-laptop>:<port>` dan samakan `BASE_URL` /
     `GOOGLE_REDIRECT_URL` di backend (atau pakai tunnel HTTPS); `localhost` hanya untuk web.
2. **Splash** (`src/app/_layout.tsx` + `src/app/index.tsx`):
   - `SplashScreen.preventAutoHideAsync()` di scope modul `_layout.tsx`.
   - `SplashScreen.hideAsync()` dipanggil di `AppShell` (root, tidak pernah unmount) saat
     `isReady` — JANGAN dipindah ke `index.tsx`: `IndexScreen` langsung `<Redirect>` dan
     unmount, sehingga rAF hide ter-cancel dan app stuck di splash.
3. **Ikon**:
   - `assets/images/icon.png`: 1024×1024 full-bleed warna `#148567` + logo 76% (iOS/legacy).
   - `assets/images/android-icon-foreground.png`: transparan, logo 58% (safe zone adaptive).
   - `app.json`: `android.adaptiveIcon.backgroundColor: "#F8FAFC"` (background ikon putih abu).
   - Jika logo berubah, regenerate ketiga aset lalu `expo prebuild` (folder native dibuat ulang).
4. **Bottom sheet** (`src/components/ui/bottom-sheet.tsx`): `Modal` tetap ter-mount sampai
   animasi tutup selesai (`mounted` state), progress Animated 0↔1: slide `translateY` +
   backdrop `bg-slate-950` opacity 0→0.45. Children sheet harus selalu dirender (bukan
   `visible ? ... : null`) supaya tidak kosong saat animasi turun.
5. **Keyboard** (`src/hooks/use-keyboard-visible.ts`): delay 160ms sebelum dianggap tertutup
   (menutupi jeda resize window di Expo Go). Tab bar & FAB `translateY` turun + `pointerEvents="none"`.
   Catatan: di APK production (edge-to-edge) window tidak menyusut oleh keyboard, jadi overlay
   memang tidak naik; perilaku naik hanya terjadi di Expo Go (`adjustResize`).
6. **Skeleton** (`src/components/ui/skeleton.tsx`): pulse opacity 0.55↔1 (750ms, native driver);
   skeleton per komponen co-located (mis. `BalanceCardSkeleton` di `balance-card.tsx`).
7. **Versi**: `APP_VERSION` dari `package.json`; `app.json → expo.version` tetap untuk native.
   Workflow menurunkan `android.versionCode` dan `ios.buildNumber` dari tag dengan rumus
   `major*10000 + minor*100 + patch` (mis. `v1.2.5` → `10205`), ditulis ke `app.json` saat build.
8. **Workflow release**:
   - `plugins/with-release-signing.js` menyuntik `signingConfigs.release` (memakai Groovy `?:`,
     bukan `||` — `||` menghasilkan boolean dan bikin Gradle gagal).
   - Env yang dibaca Gradle: `ANDROID_KEYSTORE_PATH=release.keystore`,
     `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
   - Retry 3× untuk `./gradlew assembleRelease` dan `pod install` (gagal resolve plugin
     Gradle Plugin Portal bersifat flaky).
   - Step "Hindari plugin Gradle Plugin Portal (foojay)" menghapus baris
     `org.gradle.toolchains.foojay-resolver-convention` dari
     `node_modules/@react-native/gradle-plugin/settings.gradle.kts` setelah `npm ci`.
     Plugin itu hanya ada di Gradle Plugin Portal (tidak di Maven Central) dan galat saat
     portal maintenance; tidak dibutuhkan karena CI memakai JDK 17 dari setup-java.
   - ABI split lewat `plugins/with-abi-splits.js` (`splits.abi.enable`, `universalApk true`,
     include `armeabi-v7a`, `arm64-v8a`, `x86`, `x86_64`). Hasil build:
     `app-universal-release.apk` + `app-<abi>-release.apk`; workflow menyalin jadi
     `dompetku-vX.Y.Z.apk` (universal, ±104 MB) dan `dompetku-vX.Y.Z-<abi>.apk` (±30–40 MB).
     Notifikasi Discord menaut Universal + arm64-v8a + armeabi-v7a (kalau ada).
   - Job `build-ios` di-comment (hold — belum daftar Apple Developer Program).
   - Notifikasi Discord: step terakhir job `release`, embed modern (author/title/thumbnail
     logo dari raw.githubusercontent tag/field inline/footer+timestamp), lampiran hanya jika
     file ≤ `DISCORD_ATTACH_LIMIT_MB` (default 9 MB), link unduhan selalu ada.
     Markdown `**` untuk bold harus berpasangan — pernah bug pembuka `**` tanpa penutup
     sehingga Discord menampilkan `**` mentah (sudah diperbaiki untuk link APK).
9. **Coding conventions**: lihat `AGENTS.md` (urutan import, arrow function, variabel dulu
   baru function, NativeWind, TanStack Query + zustand, akses backend hanya lewat services).
   Kode sengaja **tanpa komentar** (diminta pemilik repo).

## Secrets & konfigurasi GitHub (nama saja)

- Wajib: `EXPO_PUBLIC_API_BASE_URL` (isi `https://api.dompet-ku.web.id` tanpa `/api/v1`),
  `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`,
  `ANDROID_KEY_PASSWORD`, `DISCORD_WEBHOOK_URL`.
- Opsional: variable `DISCORD_ATTACH_LIMIT_MB`; secret iOS (`IOS_CERTIFICATE_BASE64`,
  `IOS_CERTIFICATE_PASSWORD`, `IOS_PROVISIONING_PROFILE_BASE64`, `IOS_TEAM_ID`,
  `IOS_EXPORT_METHOD`) hanya dipakai kalau job `build-ios` diaktifkan lagi.
- Keystore lokal: `dompetku-release.keystore` + `keystore.b64` (di-ignore git).
  Alias: `dompetku` (bisa dicek via `strings -e b -n 3 dompetku-release.keystore`).

## Alur rilis

```bash
git tag vX.Y.Z
git push origin vX.Y.Z
```

Workflow menyamakan versi `package.json` & `app.json` dengan tag, build APK release
bertanda tangan, membuat GitHub Release berisi `dompetku-vX.Y.Z.apk` (universal) +
`dompetku-vX.Y.Z-<abi>.apk` (`arm64-v8a`, `armeabi-v7a`, `x86`, `x86_64`), lalu kirim
notifikasi Discord.

## CI & SonarQube Cloud

- Workflow CI: `.github/workflows/ci-analysis.yml` (push ke `development`/`main`/`master`, PR,
  manual, dan `workflow_call`) menjalankan `npm ci --ignore-scripts`, `tsc --noEmit`, lint,
  `test:coverage`, lalu scan SonarQube Cloud (`SonarSource/sonarqube-scan-action`, token
  lewat secret `SONAR_TOKEN`).
- Rilis berantai lewat orchestrator `main-release.yml` (trigger tag `v*`) yang memanggil
  reusable workflow: `ci-analysis.yml` → `build-android.yml` (artifact APK) →
  `github-release.yml` (`contents: write`) → `notify-discord.yml` (`secrets: inherit`,
  unduh artifact lalu kirim webhook). Tag tidak akan membangun APK kalau test/Sonar gagal.
- Job build iOS yang di-hold dipindah ke `.github/workflows/build-ios.yml.disabled`
  (bukan file workflow aktif).
- Konfigurasi Sonar kini di-commit: `sonar-project.properties` (org `toufulabs`,
  project key `Toufulabs_dompetku`, lcov dari `coverage/lcov.info`).
- Badge dinamis di README (quality gate, coverage, security/reliability/maintainability)
  diambil dari SonarCloud untuk branch `development`; badge CI dari GitHub Actions.
- Semua `uses:` di workflow di-pin ke commit SHA penuh; `contents: write` hanya di job
  `release`; secret ditulis lewat `env:` (bukan ekspansi langsung di `run`); `.env`
  dibuat dengan `printf`.
- Automatic Analysis di SonarCloud perlu dimatikan agar analisis CI (dengan coverage)
  yang dipakai.
- Catatan: `npm ci --ignore-scripts` dipakai di CI/rilis; bila suatu paket butuh
  postinstall, jalankan langkahnya eksplisit.

## Unit test & coverage

- Stack: **Jest + `jest-expo` + `@testing-library/react-native`** (resmi Expo, mendukung
  render komponen RN & `renderHook`; React 19 tanpa `react-test-renderer`).
- Konfigurasi: `jest.config.js` (preset `jest-expo`, `setupFilesAfterEnv: jest.setup.ts`,
  alias `@/` → `src`, `@/assets/` → `assets`, coverage `text` + `lcov` ke `coverage/`),
  mock global di `jest.setup.ts` (AsyncStorage, expo-web-browser, expo-router, LinearGradient).
- Lokasi test: semua file `*.test.{ts,tsx}` dan helper (`test-utils/`) dikumpulkan di folder
  root `__tests__/` dengan struktur mirror `src/` (mis. `src/lib/api/client.ts` → `__tests__/lib/api/client.test.ts`,
  `src/app/(tabs)/dashboard.tsx` → `__tests__/app/screens-tabs.test.tsx`); jangan
  menaruh test berdampingan di dalam `src/`.
- Sonar lokal: `npm run sonar` (memakai `sonar-project.local.properties` + `SONAR_HOST_URL`/`SONAR_TOKEN` di `.env`; file itu di-ignore). Production/CI tetap memakai `sonar-project.properties` + SonarCloud.
- Perintah: `npm test`, `npm run test:watch`, `npm run test:coverage` (Jest jalan langsung
  di host lewat `node_modules/.bin/jest`; tidak memakai container/EAS).
- Coverage dikirim ke Sonar lewat `sonar.javascript.lcov.reportPaths=coverage/lcov.info`.
- Status: **291 test / 36 suite lulus**, coverage global **100% statement, branch, function,
  dan line** (ditegakkan lewat `coverageThreshold` 100% di `jest.config.js`).
  Semua modul `src/` tercakup: `lib` (termasuk `api/client.ts`, `token-store.ts`, `config.ts`), `services`,
  `stores`, `hooks`, `components`, `app` (semua screen & layout), dan `providers`.
- Helper test ada di `__tests__/test-utils/`: `fixtures.ts` (data dummy domain),
  `query-wrapper.tsx` (QueryClientProvider untuk `renderHook`), `style-mock.js` (stub CSS).
- Catatan RNTL v14: `render`, `renderHook`, `unmount`, dan `fireEvent.*` semuanya async
  (wajib `await`); `unmount()` juga harus di-`await` agar cleanup efek berjalan.

## Kualitas kode (SonarQube)

- Konfigurasi ada di `sonar-project.properties` (project key `dompetku`, `sonar.sources=src`).
- Scan lokal: `npm run sonar` (butuh `SONAR_TOKEN` & `SONAR_HOST_URL` di `.env`;
  `sonar-project.properties` dan `.scannerwork/` di-ignore git).
- Aturan yang pernah kena dan sudah diperbaiki:
  - `typescript:S9383` — promise tidak di-`void`/`await` (contoh: `refetch()` di `onRetry`
    `dashboard.tsx` harus `void refetch()`).
  - `typescript:S8786` — regex dengan backtracking super-linear
    (`/\B(?=(\d{3})+(?!\d))/g` di `format.ts`) diganti helper `groupThousands` (loop)
    untuk `formatCurrency` & `formatAmountInput`.
- Target: pertahankan 0 bugs / 0 code smells (reliability & sqale rating A).

## Notifikasi pembaruan aplikasi

- Pengecekan versi memakai backend proxy `GET /api/v1/app/release` (tanpa auth); backend
  mengambil rilis terbaru GitHub lalu cache 10 menit. Mobile tidak memanggil GitHub langsung.
- Mobile: `appReleaseService.getLatest` + hook `useAppUpdate` (TanStack Query, stale 6 jam,
  `enabled: isApiConfigured`), pembanding semver `src/lib/version.ts` dengan `APP_VERSION`.
- Dialog `UpdateDialog` lewat `UpdateDialogHost` di `_layout.tsx`: tampil jika versi rilis
  lebih baru dan belum pernah di-"Nanti" untuk versi itu (`useUpdateStore`, persist AsyncStorage
  key `dompetku.update`). Tombol Update membuka `release.releaseUrl` dengan `Linking.openURL`;
  tombol Nanti menyimpan versi yang dilewati.
- Catatan rilis diambil dari body GitHub Release; workflow `github-release.yml` sekarang menyusun
  body otomatis dari daftar commit sejak tag sebelumnya + link compare (bukan hanya link compare).
- Status test: 31 suite / 277 test lulus, coverage tetap 100%.

## Edit profil pengguna

- Card user di Pengaturan kini bisa diklik (`accessibilityLabel="Ubah profil"`) dan membuka route
  modal `/profile` (`src/app/profile.tsx`) berisi form nama tampilan (`ProfileForm`).
- Form mengedit `displayName`, `phoneNumber`, `birthDate` (dipilih lewat kalender
  `BirthDatePickerSheet`: navigasi bulan, pilih tahun per dekade, tombol Kosongkan, tanggal masa
  depan dinonaktifkan), `timezone` (pilihan
  WIB/WITA/WIT/Singapore/UTC), dan `currency` (pilihan dari `GET /api/v1/currencies`, katalog ISO
  4217 lengkap 178 kode; fallback katalog bawaan `src/lib/currency-catalog.ts` bila API gagal;
  hanya kode preferensi, belum ada konversi kurs). Validasi nama/HP/tanggal di form + backend.
- Komponen reusable `src/components/ui/search-select-field.tsx` (`SearchSelectField`): select
  dengan BottomSheet + input pencarian (filter case-insensitive), empty state, dan checkmark
  pilihan; dipakai untuk Zona waktu dan Mata uang.
- Memanggil `useUpdateProfile` (`PATCH /api/v1/me`), memperbarui auth store + toast sukses,
  lalu `router.back()`.
- Email, username Google, dan foto profil tetap belum bisa diedit dari aplikasi.
- Backend migration `000002` harus sudah di-deploy sebelum rilis APK baru.
- Status test: 36 suite / 291 test lulus, coverage tetap 100%.

## Menjalankan aplikasi: lokal vs production

- `.env` = lokal: `EXPO_PUBLIC_API_BASE_URL=http://127.0.0.1:5000` (+ `SONAR_HOST_URL`/`SONAR_TOKEN`
  untuk scan lokal); gitignored.
- `.env.production` = production: `EXPO_PUBLIC_API_BASE_URL=https://api.dompet-ku.web.id`; gitignored.
- Script `scripts/with-env.mjs` memuat file env sebelum menjalankan Expo (tidak override file lain).
- Perintah: `npm run start:dev` (lokal), `npm run start:prod` (production), `npm run android:dev`,
  `npm run android:prod`.
- HP Android via USB: `adb reverse tcp:8081 tcp:8081` dan `adb reverse tcp:5000 tcp:5000` supaya
  `127.0.0.1:5000` di HP mengarah ke backend lokal.
- Template aman tanpa secret: `.env.example`, `.env.production.example`.

## Belum dikerjakan / ide berikutnya

- iOS build: aktifkan lagi job `build-ios` + isi secret iOS setelah punya Apple Developer Program.
