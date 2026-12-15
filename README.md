<div align="center">

<img src="assets/images/logo-animation.gif" alt="Dompetku" width="190" />

# Dompetku

**Catat, atur, dan pantau keuangan bulananmu — rapi dan tanpa ribet.**

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![NativeWind](https://img.shields.io/badge/NativeWind-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://www.nativewind.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Database-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)

</div>

---

## Unduh Aplikasi

APK Android terbaru tersedia di halaman
[Releases](../../releases) — pilih versi **universal** (semua perangkat) atau
per-ABI (`arm64-v8a` untuk mayoritas HP modern) agar ukuran lebih kecil.

## Lisensi & keterbukaan

Yang dibagikan secara publik dari repositori ini adalah **aplikasi hasil build**
(APK di halaman Releases) dan dokumentasinya — **bukan open source kode**.

- Kode sumber bersifat proprietary; semua hak cipta dilindungi (`LICENSE`).
- Dilarang menyalin, memodifikasi, atau mendistribusikan ulang kode sumber tanpa
  izin tertulis pemilik.
- Mengunduh, memasang, dan memakai APK untuk penggunaan pribadi diperbolehkan.

## Fitur

|                       |                                                                 |
| :-------------------- | :-------------------------------------------------------------- |
| Login dengan Google   | Supabase Auth (OAuth via browser, PKCE)                         |
| Ringkasan per periode | Saldo, pemasukan, pengeluaran, rincian per kategori             |
| Kelola transaksi      | Tambah, ubah, hapus, filter periode/kategori/tipe, pencarian    |
| Kategori & periode    | Kategori bawaan sistem + milik pengguna, urutan periode sendiri |
| Tampilan              | Tema terang, gelap, atau mengikuti perangkat                    |

## Tech Stack

| Bagian       | Teknologi                                                        |
| :----------- | :--------------------------------------------------------------- |
| Framework    | Expo SDK 58 + Expo Router (file-based routing, typed routes)     |
| Bahasa       | TypeScript (strict)                                              |
| Styling      | NativeWind v4 (Tailwind CSS) + dark mode berbasis `class`        |
| Server state | TanStack Query                                                   |
| Client state | zustand                                                          |
| Backend      | Supabase (`@supabase/supabase-js` + AsyncStorage)                |
| Grafik & UI  | `react-native-svg`, `expo-linear-gradient`, `@expo/vector-icons` |

## Menjalankan (pengembangan internal)

Instruksi di bawah hanya untuk pemilik/pengembang repo — bukan undangan kontribusi
dan bukan dasar lisensi open source (lihat bagian Lisensi).

1. Install dependensi

   ```bash
   npm install
   ```

2. Salin konfigurasi lalu isi nilainya

   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

   Nilai ini ikut terbundel di aplikasi; proteksi data tetap lewat RLS Supabase.

3. Siapkan database Supabase: tabel `profiles`, `categories`, `transactions`,
   `monthly_settings`, dan `periods`, lengkap dengan Row Level Security per pengguna.

4. Supabase Dashboard -> Authentication -> Providers -> Google: aktifkan provider
   dan isi Client ID & Client Secret dari Google Cloud Console.

5. Supabase Dashboard -> Authentication -> URL Configuration -> Redirect URLs:

   - `dompetkurn://auth/callback` untuk development build / production
   - `exp://<host>:<port>/--/auth/callback` untuk Expo Go

   Nilai `exp://` harus sama persis dengan host yang dipakai app. Di Expo Go SDK 58,
   `Linking.createURL()` mengembalikan skema custom (`dompetkurn://...`), sehingga
   `src/lib/auth-redirect.ts` menyusun URL `exp://` secara eksplisit.

6. Jalankan

   ```bash
   npx expo start
   ```

## Perintah

```bash
npx expo start              # dev server
npx tsc --noEmit            # typecheck
npx expo lint               # lint (sekaligus aturan urutan import)
npx expo lint --fix         # rapikan otomatis
npx expo export -p android  # cek bundling produksi
```

## Struktur

```
src/app/          route: index (gerbang auth), login, auth/callback, (tabs)/*, transaction/new, transaction/[id]
src/components/   UI kit (ui/), widget dashboard, transaksi, kategori, periode, chart
src/hooks/        use-auth, use-theme, use-categories, use-periods, use-transactions, use-summary
src/services/     akses Supabase per entitas
src/stores/       zustand: auth, preferences, selected-period, toast, confirm
src/lib/          config, supabase, theme, format, errors, api client, finance/summary
src/types/        tipe domain (Category, Transaction, Period, MonthlySummary, ...)
```

Konvensi penulisan kode (urutan import, arrow function, penempatan type, styling)
ada di `AGENTS.md`.
