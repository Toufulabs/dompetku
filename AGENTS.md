This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Status & catatan pengembangan

Baca dan perbarui `docs/PROGRESS.md` sebelum/selesai mengerjakan tugas besar. Jangan mengubah
keputusan penting di sana tanpa alasan jelas. Jaga dokumentasi publik tetap bersih: jangan
menulis secret, kredensial, alamat internal, perintah lokal, contoh env, atau detail deployment.

## Lisensi

Repo ini publik tetapi kode sumbernya proprietary dan bukan open source. Jangan mengganti
`LICENSE` menjadi lisensi open source (MIT/Apache/GPL), jangan menambah klaim "open source"
di README/dokumen, dan jangan menyalin kode dari repo lain tanpa memeriksa lisensinya.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

Sebelum tugas selesai: `npx tsc --noEmit` dan `npx expo lint` harus lulus.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Auth

- Login memakai Google OAuth lewat backend; jangan memindahkan client secret ke aplikasi.
- Redirect callback aplikasi disusun di `src/lib/auth-redirect.ts`; jangan memakai
  `Linking.createURL()` langsung tanpa alasan kuat.
- Ringkasan dashboard diambil dari backend, bukan dihitung di client.

## Build & rilis

- Proyek tidak memakai EAS. Build APK dan rilis dilakukan lewat GitHub Actions saat tag `v*`
  di-push. Tag harus semver `vX.Y.Z`; versionCode diturunkan otomatis dari tag.
- Build iOS masih ditunda.
- Jangan pernah commit keystore, sertifikat, atau file `.env`.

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
- Hindari `useEffect` + `setState` untuk sinkronisasi state turunan; cukup nilai turunan langsung atau remount komponen lewat `key` — aturan React Compiler menandai pola itu sebagai error.

### Type

- Semua type/interface domain ada di `src/types/` (`models.ts`, `api.ts`, `index.ts`).
- Type khusus props boleh dibuat di file komponennya (co-located) selama tidak dipakai lintas fitur.

### Styling

- NativeWind (Tailwind) untuk semua styling komponen: `bg-white dark:bg-slate-900`, `rounded-3xl`, `text-slate-900 dark:text-slate-100`.
- Dark mode memakai strategi `class` → `colorScheme.set()` dari NativeWind (lihat `src/hooks/use-theme.ts`).
- Komponen non-RN (mis. `LinearGradient`) diatur lewat props `style`, bukan `className`.
- Warna untuk SVG/StatusBar ambil dari `src/lib/theme.ts`, bukan hardcode di komponen.

### Data & state

- Server state: TanStack Query. Hook di `src/hooks/`, query key terpusat di `src/lib/query-keys.ts`, akses backend hanya lewat `src/services/*.service.ts`.
- Client state: zustand di `src/stores/` (`auth`, `preferences`, `selected-period`, `toast`, `confirm`, `update`).
- Error selalu dilempar sebagai `ApiError` dengan pesan siap tampil (`toApiError` di `src/lib/errors.ts`).
- Jangan memanggil `fetch` langsung dari komponen.

### Struktur folder

```
src/
  app/            # route Expo Router (screen saja)
  components/     # UI reusable: ui/, dashboard/, transactions/, categories/, periods/, profile/, charts/
  hooks/          # TanStack Query + hook fitur
  lib/            # config, theme, format, errors, query client, finance, utils
  providers/      # provider global
  services/       # akses data backend
  stores/         # zustand
  types/          # type/interface
__tests__/        # semua unit test (mirror src/) + test-utils/ untuk fixture & helper
```

## Catatan rilis (wajib setiap commit FE)

Repo ini publik; jangan pernah menaruh file template/placeholder atau catatan bergaya AI di
`docs/release-notes/`. Setiap kali membuat commit di repo mobile ini, agent wajib menambah atau
memperbarui catatan rilis untuk versi rilis berikutnya:

- File: `docs/release-notes/v<versi-rilis-berikutnya>.md`.
- Versi berikutnya: bila versi `package.json` sudah punya tag rilis, gunakan patch berikutnya;
  bila user menyebut versi target atau commit mengubah versi `package.json`/`app.json`, pakai
  versi tersebut. Pastikan nama file sama dengan tag `vX.Y.Z`.
- Tulis ringkasan yang dibaca end user dalam bahasa Indonesia natural: apa yang berubah dan
  gunanya buat pengguna.
- Dilarang: daftar commit, `feat(profile): ...`, hash, nama file/fungsi, istilah teknis internal,
  atau teks placeholder.
- Workflow rilis membaca `docs/release-notes/<tag>.md` sebagai body GitHub Release yang juga
  ditampilkan di dialog pembaruan aplikasi; release gagal jika file untuk tag itu belum ada.
- Saat commit hanya berisi perubahan internal, tulis catatan seperlunya yang tetap jujur dan
  bisa dipahami pengguna, atau gabungkan ke catatan rilis berikutnya yang sudah ada.

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Library dengan native module membutuhkan build APK baru; Expo Go hanya memuat modul bawaannya.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- Jangan menulis komentar di kode; kalau terpaksa, bahasa Indonesia. Jangan menaruh nilai secret atau URL sensitif di README/dokumen publik.
