# HappyLearn - Firebase Auth (Verify Email & Google Account) + Cloud Firestore

> **Branch:** `firebase-auth` (Integrasi Mandiri Firebase pada React Native Expo TypeScript)  
> **Firebase Project:** `apps-hybrid` (`552655351129`)  
> **Lokasi Database Target:** `asia-southeast2` (Jakarta)  
> **Teknologi:** React Native `0.88.1` + Expo SDK `58` + TypeScript (`.tsx`/`.ts`) + Firebase SDK `v13`

---

## Fitur Terintegrasi

1. **Firebase Authentication — Verifikasi Email (`Email/Password`):**
   - Pendaftaran akun mengirim tautan verifikasi otomatis melalui `sendEmailVerification(user)` ([`src/services/authService.ts`](src/services/authService.ts)).
   - Pengguna yang belum terverifikasi otomatis diarahkan ke layar [`src/screens/VerifyEmailScreen.tsx`](src/screens/VerifyEmailScreen.tsx) untuk mengecek status (`user.reload()`) atau mengirim ulang tautan verifikasi.
   - Persistensi sesi React Native memakai `initializeAuth` + `getReactNativePersistence(AsyncStorage)` ([`src/services/firebase.ts`](src/services/firebase.ts)).

2. **Firebase Authentication — Google Account Sign-In (`Google OAuth 2.0`):**
   - Login Google Account diimplementasikan menggunakan `expo-auth-session/providers/google` (`Google.useIdTokenAuthRequest`) dan `GoogleAuthProvider.credential(idToken)` ([`src/screens/LoginScreen.tsx`](src/screens/LoginScreen.tsx)).
   - Menggunakan Web OAuth Client ID dari `google-services.json` proyek `apps-hybrid` serta custom URI scheme `happylearn://` pada [`app.json`](app.json).

3. **Cloud Firestore Database & Security Rules:**
   - Layanan data [`src/services/firestoreService.ts`](src/services/firestoreService.ts) menyimpan:
     - `users/{uid}`: profil mahasiswa, metode autentikasi (`password` / `google.com`), status verifikasi email, dan timestamp login.
     - `users/{uid}/bookmarks/{courseId}`: mata kuliah tersimpan.
     - `users/{uid}/rpsProgress/{courseId}`: progres checklist pertemuan mingguan RPS (`W1`–`W7`).
     - `users/{uid}/quizAttempts/{attemptId}`: riwayat skor kuis formatif.
   - Aturan keamanan [`firestore.rules`](firestore.rules) mewajibkan kepemilikan `request.auth.uid == userId` serta token terverifikasi `request.auth.token.email_verified == true` untuk mengakses subkoleksi pengguna.

---

## Struktur Berkas Firebase

- `.firebaserc` & `firebase.json` — Konfigurasi proyek Firebase `apps-hybrid`, provider Auth, serta path `firestore.rules` & `firestore.indexes.json`.
- `google-services.json` — Konfigurasi resmi Android app (`com.binus.happylearn`) dari Firebase CLI.
- `firestore.rules` & `firestore.indexes.json` — Aturan keamanan & definisi indeks Cloud Firestore.
- `src/services/firebase.ts` — Inisialisasi Firebase App, Auth (`AsyncStorage` persistence), dan Firestore.
- `src/services/authService.ts` — Fungsi Register + Email Verification, Login, Google Sign-In, Reload Verification Status, dan Logout.
- `src/services/firestoreService.ts` — Operasi baca/tulis Firestore (`users`, `bookmarks`, `rpsProgress`, `quizAttempts`).
- `src/screens/VerifyEmailScreen.tsx` — Layar verifikasi email wajib sebelum masuk ke aplikasi utama.

---

## Langkah Menjalankan & Menyelesaikan Aktivasi Cloud Firestore

1. **Clone branch `firebase-auth` & install dependensi:**
   ```bash
   git clone -b firebase-auth https://github.com/ImanuelSalvador/Tugas-Hybrid.git
   cd Tugas-Hybrid
   npm install
   ```

2. **Aktifkan Cloud Firestore API (wajib 1 kali di Google Cloud / Firebase Console):**
   Buka tautan berikut dengan akun Google proyek `apps-hybrid`, lalu klik **Enable**:
   https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=apps-hybrid

   Setelah aktif, buat database di region `asia-southeast2` (Jakarta) dan deploy aturan keamanan:
   ```bash
   npx -y firebase-tools@latest firestore:databases:create --project apps-hybrid --location="asia-southeast2"
   npx -y firebase-tools@latest deploy --only firestore,auth --project apps-hybrid
   ```

3. **Jalankan aplikasi React Native:**
   ```bash
   npx tsc --noEmit
   npx expo start
   ```
   Tekan `a` untuk membuka di Android Emulator atau scan QR Code lewat **Expo Go**.
