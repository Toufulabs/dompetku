<div align="center">

<img src="assets/images/logo-animation.gif" alt="Dompetku" width="190" />

# Dompetku

**Catat, atur, dan pantau keuangan bulananmu — rapi dan tanpa ribet.**

[![Expo SDK](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![NativeWind](https://img.shields.io/badge/NativeWind-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://www.nativewind.dev)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Database-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)

[![CI](https://github.com/Toufulabs/dompetku/actions/workflows/ci-analysis.yml/badge.svg?branch=development)](https://github.com/Toufulabs/dompetku/actions/workflows/ci-analysis.yml)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=Toufulabs_dompetku&metric=alert_status&branch=development)](https://sonarcloud.io/summary/new_code?id=Toufulabs_dompetku&branch=development)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=Toufulabs_dompetku&metric=coverage&branch=development)](https://sonarcloud.io/component_measures?id=Toufulabs_dompetku&metric=coverage&branch=development)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=Toufulabs_dompetku&metric=security_rating&branch=development)](https://sonarcloud.io/component_measures?id=Toufulabs_dompetku&metric=security_rating&branch=development)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=Toufulabs_dompetku&metric=reliability_rating&branch=development)](https://sonarcloud.io/component_measures?id=Toufulabs_dompetku&metric=reliability_rating&branch=development)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=Toufulabs_dompetku&metric=sqale_rating&branch=development)](https://sonarcloud.io/component_measures?id=Toufulabs_dompetku&metric=sqale_rating&branch=development)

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
