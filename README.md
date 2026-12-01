# HappyLearn - Aplikasi Mobile React Native (TypeScript / TSX)

> **Tugas Ujian Tengah Semester (Mid Exam)**  
> **Mata Kuliah:** COMP6923051 - Hybrid Application Development  
> **Program Studi:** Computer Science / Teknik Informatika  
> **Institusi:** BINUS University (Kampus Semarang)  
> **Tahun Akademik:** 2026/2027 (Semester Ganjil)  

---

## Identitas Mahasiswa
- **Nama Mahasiswa:** Djie, Fernando S.V.W
- **NIM / Student ID:** 2802458592
- **Kelas:** LA95
- **Email Mahasiswa:** djie.wijaya@binus.ac.id
- **Dosen Pengampu:** Anang Prasetyo (D6672)
- **Tema Studi Kasus:** Education (HappyLearn: Aplikasi Manajemen Pembelajaran Mahasiswa)
- **Teknologi:** React Native 0.88 + Expo SDK 58 + TypeScript (`.tsx` / `.ts`)
- **Repositori GitHub:** [https://github.com/ImanuelSalvador/Tugas-Hybrid](https://github.com/ImanuelSalvador/Tugas-Hybrid)
- **Tautan Video Demo (3-5 Menit):** [https://drive.google.com/drive/folders/1VeY-DwxY17QEAwC4dXYVLu1jauvj3xVi?usp=sharing](https://drive.google.com/drive/folders/1VeY-DwxY17QEAwC4dXYVLu1jauvj3xVi?usp=sharing)
- **Berkas Deklarasi AI:** Tersedia versi cetak resmi [AI_DECLARATION_FORM.pdf](AI_DECLARATION_FORM.pdf) dan laporan markdown [AI_USAGE.md](AI_USAGE.md).

---

## Panduan Menjalankan Aplikasi

Aplikasi ini dibangun menggunakan **React Native dengan Expo dan TypeScript (`.tsx`)** menggunakan React Native Core Components (`View`, `Text`, `TextInput`, `TouchableOpacity`, `ScrollView`, `Modal`, `StyleSheet`, `KeyboardAvoidingView`) serta ikon native `@expo/vector-icons` (`Ionicons`) tanpa elemen HTML atau DOM.

### 1. Prasyarat Sistem
- Node.js versi 18.x atau lebih baru
- Package manager `npm`
- Aplikasi **Expo Go** di perangkat Android/iOS atau **Android Emulator** (Android Studio)

### 2. Langkah Instalasi & Menjalankan
```bash
# 1. Clone repositori dari GitHub
git clone https://github.com/ImanuelSalvador/Tugas-Hybrid.git

# 2. Masuk ke direktori proyek
cd Tugas-Hybrid

# 3. Pasang seluruh dependensi React Native & Expo
npm install

# 4. Jalankan server Metro Bundler Expo
npx expo start

# Atau jalankan langsung di Android Emulator:
npm run android
```
Pindai QR Code yang tampil di terminal menggunakan aplikasi **Expo Go** di smartphone, atau tekan tombol **`a`** di terminal untuk membuka aplikasi pada **Android Emulator**.

### 3. Verifikasi TypeScript & Bundling Native
```bash
# Cek tipe data TypeScript strict mode
npx tsc --noEmit

# Uji kompilasi bundle Android (Hermes bytecode)
npx expo export --platform android
```

### 4. Akun Pengujian (Demo Credentials)
- **NIM / Username:** `student` *(atau `2802458592`)*
- **Password:** `12345`
- Tersedia tombol **"Gunakan Akun Mahasiswa Demo"** pada layar autentikasi untuk pengisian otomatis.

---

## Dokumentasi Layar Aplikasi (Minimal 4 Layar Sesuai Spesifikasi)

1. **Layar 1: Autentikasi (Register & Login) — `src/screens/LoginScreen.tsx`**
   - Merupakan layar pertama saat aplikasi dijalankan (`isLogin` dimulai dari `false`).
   - Menggabungkan formulir Login dan Register dalam satu layar menggunakan mode switcher interaktif dengan `KeyboardAvoidingView`.
   - Dilengkapi validasi input sederhana (pengecekan kolom kosong dan kecocokan kredensial), tombol demo cepat, dan mengarahkan langsung ke Halaman Utama.

2. **Layar 2: Halaman Utama / Beranda — `src/screens/HomeScreen.tsx`**
   - Menampilkan sapaan mahasiswa, metrik capaian akademik (4 matkul, 1 selesai, IPK 3.85), featured card perkuliahan utama, pencarian kata kunci (*live search*), filter kategori, dan daftar mata kuliah menggunakan komponen `CourseCard.tsx`.

3. **Layar 3: Halaman Detail Mata Kuliah & Silabus RPS — `src/screens/CoursesScreen.tsx`**
   - Dibuka saat pengguna menekan kartu mata kuliah dari Halaman Utama atau tab Silabus.
   - Menggunakan komponen reusable native `ModalDialog.tsx` (`Modal` React Native dengan dukungan tombol Back Android via `onRequestClose`).
   - Menampilkan kode MK, dosen, bobot SKS, deskripsi capaian, tombol unduh RPS, checklist interaktif pertemuan W1-W7, dan tombol navigasi langsung ke kuis.

4. **Layar 4: Halaman Fitur Pendukung (Kuis Interaktif & Evaluasi) — `src/screens/QuizScreen.tsx`**
   - Menyediakan kuis pilihan ganda 5 butir soal dengan countdown timer 300 detik (otomatis submit saat waktu habis), navigasi cepat nomor soal 1-5, pengisian jawaban demo, kalkulasi skor kelulusan otomatis, dan pembahasan rasional kunci jawaban.

5. **Layar Tambahan: Profil Mahasiswa — `src/screens/ProfileScreen.tsx`**
   - Menampilkan dossier biodata akademik mahasiswa BINUS University Semarang, metrik IPK & SKS interaktif, rincian sistem desain token, dan tombol keluar sesi (`Logout`).

---

## Penjelasan Konsep React Native (Jawaban Soal 6 / f)

React Native adalah framework pengembangan aplikasi mobile *cross-platform* (hybrid modern) berbasis TypeScript/JavaScript yang memungkinkan pengembang membangun aplikasi native Android dan iOS menggunakan satu basis kode berbasis paradigma deklaratif React.

### Cara Kerja React Native
React Native bekerja dengan memisahkan eksekusi logika TypeScript/JavaScript pada *JavaScript Thread* (dijalankan mesin Hermes) dari lapisan antarmuka pengguna native sistem operasi pada *UI Thread* (Android Views / iOS UIKit). Keduanya berkomunikasi secara efisien melalui *Native Bridge* maupun arsitektur modern *JavaScript Interface (JSI)*. Saat komponen `.tsx` seperti `<View>`, `<Text>`, dan `<TouchableOpacity>` dideklarasikan, React Native tidak merender tag HTML (`<div>`, `<span>`, `<button>`), melainkan memetakannya menjadi elemen antarmuka native platform secara langsung (`android.view.ViewGroup` pada Android dan `UIView` pada iOS).

### 3 Keunggulan React Native untuk Aplikasi Hybrid:
1. **Single Codebase, Multi-Platform:** Satu basis kode `.tsx` dan logika bisnis dapat dikompilasi untuk Android maupun iOS, menghemat waktu dan biaya pengembangan serta pemeliharaan.
2. **Performa Native Sejati:** Berbeda dengan aplikasi berbasis WebView lama (Cordova/PhoneGap) yang terbatas di dalam browser terisolasi, React Native menghasilkan rendering, animasi, dan respons sentuhan native murni.
3. **TypeScript, React Hooks, dan Fast Refresh:** Dukungan tipe data statis TypeScript (`.tsx`), state management via Hooks (`useState`, `useEffect`, `useMemo`), dan Fast Refresh mempercepat siklus pengembangan dan mencegah galat tipe saat kompilasi.

### Komponen, Props, State, dan Navigasi dengan Contoh Kode Sendiri:

- **Komponen & Props (`src/components/CourseCard.tsx`):** Komponen dibangun dari React Native Core Components (`View`, `Text`, `TouchableOpacity`, `StyleSheet`) dengan interface props TypeScript.
```tsx
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import type { CourseItem } from '../data/coursesData';

interface CourseCardProps {
  c: CourseItem;
  onPilih?: (course: CourseItem) => void;
}

export default function CourseCard({ c, onPilih }: CourseCardProps) {
  return (
    <TouchableOpacity onPress={() => onPilih && onPilih(c)} style={s.card}>
      <Text style={s.judul}>{c.title}</Text>
      <Text style={s.dosen}>{c.dosen}</Text>
    </TouchableOpacity>
  );
}
```

- **State (`src/screens/LoginScreen.tsx`):** Mengelola nilai input `TextInput` dan pesan error secara reaktif dengan Hook `useState`.
```tsx
const [u, setU] = useState('student');
const [err, setErr] = useState('');

function handleInput(text: string) {
  setU(text);
  if (err) setErr('');
}
```

- **Navigasi (`App.tsx`):** Berpindah antar layar aplikasi berdasarkan state autentikasi dan tab aktif dengan `SafeAreaView`.
```tsx
const [tabAktif, setTabAktif] = useState<TabRoute>('home');

return (
  <View style={styles.pageBody}>
    {tabAktif === 'home' ? <HomeScreen user={user} onNavigate={setTabAktif} /> : null}
    {tabAktif === 'courses' ? <CoursesScreen onNavigate={setTabAktif} /> : null}
    {tabAktif === 'quiz' ? <QuizScreen onNavigate={setTabAktif} /> : null}
  </View>
);
```

---

## Analisis Kebutuhan Sistem (Jawaban Soal 8 / h)

### 1. Identifikasi Masalah
Mahasiswa sering mengalami fragmentasi informasi perkuliahan: silabus RPS terpisah dari materi kuliah, kuis latihan mandiri tidak tersedia terintegrasi dalam satu aplikasi seluler, dan portal akademik web konvensional kurang responsif diakses melalui perangkat smartphone.

### 2. Target Pengguna
- Mahasiswa aktif program sarjana (khususnya program studi Computer Science).
- Dosen pengampu mata kuliah yang membutuhkan media pembelajaran terstruktur.

### 3. Minimal 5 Kebutuhan Pengguna (User Requirements)
1. **REQ-01 (Autentikasi):** Pengguna dapat melakukan login dan registrasi akun mahasiswa dengan validasi kesalahan masukan secara langsung.
2. **REQ-02 (Katalog Perkuliahan):** Pengguna dapat menjelajahi daftar mata kuliah lengkap dengan ringkasan SKS, nama dosen, progres, dan kategori.
3. **REQ-03 (Pencarian & Penyaringan):** Pengguna dapat memfilter mata kuliah berdasarkan kategori (Pemrograman, Desain, Basis Data, Jaringan) dan kata kunci pencarian.
4. **REQ-04 (Detail RPS):** Pengguna dapat membuka rincian capaian pembelajaran, deskripsi, serta checklist silabus pertemuan mingguan dalam modal native.
5. **REQ-05 (Uji Pemahaman Formatif):** Pengguna dapat mengerjakan kuis interaktif berpenghitung waktu mundur dengan evaluasi nilai dan pembahasan otomatis.

### 4. Tabel Pemetaan Kebutuhan ke Layar dan Komponen

| ID Kebutuhan | Deskripsi Kebutuhan | Layar Terkait | Komponen TypeScript yang Mengimplementasikan |
|---|---|---|---|
| **REQ-01** | Autentikasi Login & Register | Layar 1 (`LoginScreen.tsx`) | `InputField.tsx`, `Logo.tsx`, State `mode/u/p/err` |
| **REQ-02** | Katalog Perkuliahan & Beranda | Layar 2 (`HomeScreen.tsx`) | `CourseCard.tsx`, `COURSES_DATABASE` (`coursesData.ts`) |
| **REQ-03** | Pencarian & Filter Kategori | Layar 2 (`HomeScreen.tsx`) & Layar 3 (`CoursesScreen.tsx`) | `CATEGORIES_CATALOG`, state `q`, array filter |
| **REQ-04** | Rincian Silabus & RPS Mingguan | Layar 3 (`CoursesScreen.tsx`) | `ModalDialog.tsx`, `activeCourseDetailRecord` |
| **REQ-05** | Kuis Interaktif & Evaluasi Hasil | Layar 4 (`QuizScreen.tsx`) | `QUIZ_QUESTION_BANK`, `useEffect` timer, skor evaluator |
| **REQ-06** | Profil Mahasiswa & Pengaturan | Layar 5 (`ProfileScreen.tsx`) | `INITIAL_STUDENT_PROFILE`, logout dispatcher |

### 5. Alasan Keputusan Desain & Rencana Pengembangan
- **Keputusan Desain & Google Stitch:** Mengadopsi sistem desain visual dari Google Stitch (*LangEase Organic Play*: Forest Emerald `#1F654D`, Golden Honey `#F59E0B`, Sunlit Linen `#FAF7F2`, border-radius `14-24px`, elevasi taktil) yang diimplementasikan murni ke React Native `StyleSheet` tanpa CSS web agar tetap konsisten lintas perangkat Android dan iOS.
- **Rencana Pengembangan Lanjutan:**
  1. Menghubungkan layer statis `src/data/coursesData.ts` ke REST API / Supabase PostgreSQL.
  2. Menambahkan penyimpanan lokal persisten progres RPS menggunakan `@react-native-async-storage/async-storage`.
  3. Membangun paket rilis APK/AAB Android dan IPA iOS melalui Expo EAS Build (`eas build`).
