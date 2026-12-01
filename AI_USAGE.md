# BINUS UNIVERSITY 
## ARTIFICIAL INTELLIGENCE USE DECLARATION FORM

**FM-BINUS-AA-FPU-78/V2R6**

I/We* hereby:
- **Name:** Djie, Fernando S.V.W
- **Student ID:** 2802458592
- **Class:** LA95
- **Email:** djie.wijaya@binus.ac.id
- **Course Code:** COMP6923051
- **Course Title:** Hybrid Application Development
- **Assignment Title:** Mid Exam (Ujian Tengah Semester)
- **Assignment Type:** Partial (Maksimal kontribusi AI 50% sesuai pedoman SoCS BINUS)

Declare that I/we* **have used** AI in the completion and preparation of the assignment listed above.

If Yes, the AI tools used are as follows:

| ASSIGNMENT PART | USED AI TOOL? | TOOL(S) USED | KEY PROMPT |
|---|---|---|---|
| **Idea and content discussion** | **Yes** | Google Gemini / DeepMind Assistant | *"Bantu diskusikan arsitektur prototipe mobile React Native TypeScript HappyLearn (Education) dengan 4 layar sesuai silabus COMP6923051"* |
| **Text/Script generation** | **Yes** | Google Gemini / DeepMind Assistant | *"Bantu susun draf penjelasan teknis konsep React Native (300-500 kata) dan pemetaan analisis kebutuhan pengguna untuk README.md"* |
| **Image/Video/Graphics generation & UI Design** | **Yes** | Google Stitch (stitch.googleapis.com) MCP & Google Gemini | *"Rancang mobile design tokens (palet #1F654D, #F59E0B, rounded 16px, dan tactile card shadow) untuk StyleSheet React Native"* |
| **Translation, grammar, and spelling check** | **Yes** | Google Gemini / DeepMind Assistant | *"Periksa tata bahasa dan istilah teknis TypeScript React Native pada dokumentasi README.md"* |
| **Others (Code Architecture & Complex Features)** | **Yes** | Google Gemini / DeepMind Assistant | *"Bantu buatkan logika timer countdown 300 detik kuis interaktif, skema TypeScript terpisah (coursesData.ts), dan reusable native ModalDialog.tsx"* |

**Approximate contribution of AI in the final submission of assignment is:** **45%**  
*(Catatan: 55% kode dan struktur utama dikerjakan oleh mahasiswa meliputi layar Login/Register, Beranda Utama, InputField, CourseCard, Logo, integrasi navigasi App.tsx, serta pengujian kompilasi Expo React Native).*

I/We* also declare that any use of AI/artificial intelligence for the course mentioned above has been disclosed in this letter.

Tersedia versi PDF formulir resmi bertanda tangan pada berkas: **[AI_DECLARATION_FORM.pdf](AI_DECLARATION_FORM.pdf)**.

**Semarang, 06 November 2026**

*(Tanda Tangan Mahasiswa)*

**Djie, Fernando S.V.W**  
Student ID: 2802458592  
Class: LA95  

---

## [Jawaban Soal 9 / i] Log Bukti Penggunaan AI & Riwayat Kolaborasi

Sesuai ketentuan penugasan ujian bertipe **Partial**, penggunaan AI diperbolehkan hingga 50% untuk membantu proses analisis, perancangan UI/UX, pembuatan komponen kompleks di luar materi dasar, serta perapian dokumentasi.

### 1. Pembagian Kolaborasi Gaya Kode (*Two Coding Styles Architecture*):

| Komponen / Bagian Kode | Kontributor Utama | Karakteristik Gaya Kode (*Style*) |
|---|---|---|
| `src/screens/LoginScreen.tsx` | **Mahasiswa (Human)** | Sederhana, variabel langsung (`mode, u, p, nama, nim, err`), tanpa komentar, dibangun dengan Core Components React Native (`View, Text, KeyboardAvoidingView, TouchableOpacity, StyleSheet`). |
| `src/screens/HomeScreen.tsx` | **Mahasiswa (Human)** | Variabel ringkas (`q, kat, listFiltered`), pemetaan data langsung, tanpa komentar, menggunakan React Native ScrollView dan Core Components. |
| `src/components/InputField.tsx` | **Mahasiswa (Human)** | Komponen input sederhana dengan interface props TypeScript (`label, val, onChangeText, iconName, err`), tanpa komentar. |
| `src/components/CourseCard.tsx` | **Mahasiswa (Human)** | Komponen kartu reusable ringkas (`c, onPilih, onSimpan`), tanpa komentar. |
| `src/components/Logo.tsx` | **Mahasiswa (Human)** | Komponen logo identitas aplikasi ringkas dengan Core Components, tanpa komentar. |
| `src/data/coursesData.ts` | **AI Assistant Collab** | Skema interface TypeScript formal (`CourseItem`, `QuizQuestion`, `StudentProfile`) dengan JSDoc terstruktur dan penamaan deskriptif panjang (`COURSES_DATABASE`, `QUIZ_QUESTION_BANK`). |
| `src/components/Icon.tsx` | **AI Assistant Collab** | Pembungkus vektor native `@expo/vector-icons` (`Ionicons`) tanpa HTML SVG. |
| `src/components/ModalDialog.tsx` | **AI Assistant Collab** | Komponen modal native menggunakan React Native `Modal` API dengan penanganan back button Android (`onRequestClose`) dan JSDoc formal. |
| `src/screens/CoursesScreen.tsx` | **AI Assistant Collab** | Filtering menggunakan predikat `useMemo`, bookmark toggle, dan modal checklist RPS interaktif. |
| `src/screens/QuizScreen.tsx` | **AI Assistant Collab** | Logika timer interval `useEffect`, kalkulasi evaluasi skor persentase, penanganan timeout otomatis, dan audit jawaban per butir. |
| `src/screens/ProfileScreen.tsx` | **AI Assistant Collab** | Penggabungan data profil statis, metrik IPK interaktif, inspeksi token Stitch, dan konfigurasi sesi logout. |

---

### 2. Log Riwayat Prompt Kunci Bantuan AI

#### Prompt 1: Pembuatan Skema TypeScript & Data Terpisah
- **User Prompt:**  
  *"Buatkan berkas data statis terpisah coursesData.ts lengkap dengan interface TypeScript berisi katalog mata kuliah, RPS pertemuan, dan bank soal kuis agar memenuhi kriteria kode poin e."*
- **Tindakan AI:**  
  Menghasilkan berkas `src/data/coursesData.ts` dengan interface TypeScript ketat (`CourseItem`, `QuizQuestion`, `RpsMeeting`) dan bank soal kuis beserta kunci jawaban.
- **Modifikasi Mahasiswa:**  
  Menyesuaikan data dosen, kode matkul BINUS (`COMP6923051`), serta rincian silabus perkuliahan.

#### Prompt 2: Pembuatan Logika Timer Kuis & Kalkulasi Nilai
- **User Prompt:**  
  *"Bantu buatkan logika kuis interaktif dengan React Hooks di TSX: countdown timer 5 menit otomatis submit jika waktu habis, kalkulasi skor persentase benar/salah, dan evaluasi hasil kuis."*
- **Tindakan AI:**  
  Menghasilkan hook `useEffect` dengan `setInterval` pada `src/screens/QuizScreen.tsx`, penghitung nilai otomatis, serta akordeon audit pembahasan.
- **Modifikasi Mahasiswa:**  
  Menghubungkan tombol aksi navigasi kembali ke beranda dan pengujian ulang (*retake*).

#### Prompt 3: Reusable Native Modal Dialog & Native Vector Icons
- **User Prompt:**  
  *"Buatkan reusable component ModalDialog.tsx murni React Native Modal dan Icon.tsx menggunakan @expo/vector-icons tanpa tag SVG/HTML."*
- **Tindakan AI:**  
  Membuat `src/components/ModalDialog.tsx` dan `src/components/Icon.tsx` 100% kompatibel iOS/Android tanpa elemen DOM/HTML.
- **Modifikasi Mahasiswa:**  
  Mengintegrasikan `ModalDialog` ke `CoursesScreen.tsx` dan `Icon` di seluruh tab serta kartu kursus.

#### Prompt 4: Perancangan Token Visual Google Stitch untuk React Native StyleSheet
- **User Prompt:**  
  *"Dosen mengizinkan penggunaan Google Stitch untuk desain antarmuka. Bantu adaptasikan mobile design tokens (Forest Emerald #1F654D, Golden Honey #F59E0B, radius 16px, dan elevasi taktil) ke React Native StyleSheet."*
- **Tindakan AI (Google Stitch MCP):**  
  Menyediakan token warna dan skala elevasi taktil (`borderBottomWidth`, `shadowColor`, `elevation`) untuk antarmuka mobile `StyleSheet.create`.
- **Pembuktian Implementasi:**  
  Seluruh komponen dan layar kini berada murni di proyek **React Native Expo TypeScript (`.tsx`)**, tanpa `index.html`, tanpa `react-dom`, serta lolos pengecekan strict TypeScript (`tsc --noEmit`) dan bundler native Android Metro/Hermes.
