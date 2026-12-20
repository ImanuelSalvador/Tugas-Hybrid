# HappyLearn - Firebase Auth (Verify Email & Google Account) + Cloud Firestore

> **Branch:** `firebase-auth` (Integrasi Mandiri Firebase pada React Native Expo TypeScript)  
> **Firebase Project:** `apps-hybrid` (`552655351129`)  
> **Database Cloud Firestore:** `(default)` (`FIRESTORE_NATIVE`, `STANDARD`, location `nam5`)  
> **Teknologi:** React Native `0.88.1` + Expo SDK `58` + TypeScript (`.tsx`/`.ts`) + Firebase SDK `v13`

---

## Fitur Terintegrasi

1. **Firebase Authentication — Verifikasi Email (`Email/Password`):**
   - Pendaftaran akun mengirim tautan verifikasi otomatis melalui `sendEmailVerification(user)` ([`src/services/authService.ts`](src/services/authService.ts)).
   - Pengguna yang belum terverifikasi otomatis diarahkan ke layar [`src/screens/VerifyEmailScreen.tsx`](src/screens/VerifyEmailScreen.tsx) untuk mengecek status (`user.reload()`) atau mengirim ulang tautan verifikasi.
   - Persistensi sesi React Native memakai `initializeAuth` + `getReactNativePersistence(AsyncStorage)` ([`src/services/firebase.ts`](src/services/firebase.ts)).

2. **Firebase Authentication — Google Account Sign-In (`Google OAuth 2.0`):**
   - Login Google Account diimplementasikan menggunakan `expo-auth-session/providers/google` (`Google.useIdTokenAuthRequest`) + `GoogleAuthProvider.credential(idToken)` untuk native mobile ([`src/screens/LoginScreen.tsx`](src/screens/LoginScreen.tsx)) serta `signInWithPopup` + `GoogleAuthProvider` (`signInWithGoogleWebPopup`) pada runtime Web (`Platform.OS === 'web'`).
   - Menggunakan Web OAuth Client ID dari `google-services.json` proyek `apps-hybrid` serta custom URI scheme `happylearn://` pada [`app.json`](app.json).

3. **Cloud Firestore Database & Security Rules:**
   - Layanan data [`src/services/firestoreService.ts`](src/services/firestoreService.ts) menyimpan:
     - `users/{uid}`: profil mahasiswa, metode autentikasi (`password` / `google.com`), status verifikasi email, dan timestamp login.
     - `users/{uid}/bookmarks/{courseId}`: mata kuliah tersimpan.
     - `users/{uid}/rpsProgress/{courseId}`: progres checklist pertemuan mingguan RPS (`W1`–`W7`).
     - `users/{uid}/quizAttempts/{attemptId}`: riwayat skor kuis formatif.
   - Aturan keamanan [`firestore.rules`](firestore.rules) mewajibkan kepemilikan `request.auth.uid == userId` serta token terverifikasi `request.auth.token.email_verified == true` untuk mengakses subkoleksi pengguna.

---

## Download APK Android (Siap Install)

- **Langsung dari GitHub (Direct Raw Download):** https://github.com/ImanuelSalvador/Tugas-Hybrid/raw/main/releases/HappyLearn-v1.0.0-release.apk
- **Lokasi File di Repositori:** [`releases/HappyLearn-v1.0.0-release.apk`](releases/HappyLearn-v1.0.0-release.apk) (`44.1 MB`, signed release APK untuk `arm64-v8a` & `x86_64`)
- **Tautan Alternatif (Google Drive):** https://drive.google.com/file/d/16q3meAHqdIWXS47lvNHB6Dj63nMvTVZC/view

---

## Video Demo Integrasi (Google Drive)

Rekaman langkah integrasi lengkap (dari instalasi SDK Firebase, pengambilan `firebaseConfig` & Web Client ID, implementasi kode + `firestore.rules`, pemeriksaan `tsc`, hingga pengujian langsung Verifikasi Email & Google Sign-In serta audit Firebase Console) tersedia pada tautan berikut:

- **Tautan Video (Google Drive):** https://drive.google.com/file/d/1faO-dP5rceB5aG9IiHBHs6YI53pLa17n/view?usp=drivesdk
- **Spesifikasi:** `1920x1080`, `30 fps`, durasi `156.6 detik` (`02:36`), narasi Bahasa Indonesia, disunting secara terprogram menggunakan HyperFrames.
- **Alur Demo di Video:**
  1. Instalasi `firebase`, `expo-auth-session`, `expo-crypto`, `expo-web-browser`, dan paket pendukung di VS Code Terminal.
  2. Pengambilan `firebaseConfig` & Google Web SDK Client ID dari Firebase Console (`apps-hybrid`).
  3. Penulisan konfigurasi `app.json`, `src/services/firebase.ts`, `authService.ts`, `firestoreService.ts`, layar `VerifyEmailScreen.tsx`, `LoginScreen.tsx`, serta `firestore.rules`.
  4. Validasi tipe `npx tsc --noEmit` (0 error) dan menjalankan `npx expo start` pada Expo Web (`localhost:8081`).
  5. Uji registrasi Email/Password (`warindonesian9+test@gmail.com`) yang otomatis masuk ke layar `VerifyEmailScreen` hingga verifikasi email.
  6. Uji Google Sign-In (`warindonesian9@gmail.com`) hingga status `Verified`, tampilan profil, serta verifikasi dokumen `users/{uid}` di Firebase Console.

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

## Daftar Command Lengkap (Dari Awal Hingga Pengujian)

Berikut seluruh command CLI yang dijalankan untuk membangun integrasi Firebase Auth + Cloud Firestore + Expo Web pada proyek ini:

1. **Instalasi Firebase SDK & library React Native resmi (Navigasi, PDF/Sharing, Haptics, Clipboard):**
   ```bash
   npm install firebase
   npx expo install @react-native-async-storage/async-storage expo-auth-session expo-crypto expo-web-browser react-dom react-native-web @expo/metro-runtime
   npx expo install @react-navigation/native @react-navigation/bottom-tabs react-native-screens expo-print expo-sharing expo-haptics expo-clipboard
   ```

2. **Login & setup project Firebase CLI (`apps-hybrid`):**
   ```bash
   npx -y firebase-tools@latest login
   npx -y firebase-tools@latest projects:list
   npx -y firebase-tools@latest deploy --only firestore --project apps-hybrid
   ```

3. **Verifikasi TypeScript, Prebuild Android, & Compile APK Siap Install:**
   ```bash
   npx tsc --noEmit
   npx expo prebuild --platform android
   cd android
   .\gradlew assembleRelease "-PreactNativeArchitectures=arm64-v8a,x86_64"
   adb install -r app\build\outputs\apk\release\app-release.apk
   ```
   *(Output APK mandiri siap install dihasilkan di `android/app/build/outputs/apk/release/app-release.apk` dan juga tersedia salinannya di `Downloads/HappyLearn-v1.0.0-release.apk`.)*

4. **Jalankan Expo Web / Metro Dev Server:**
   ```bash
   npx expo start
   npx expo start --web
   npx expo export --platform web
   ```

5. **Verifikasi Git Push ke Branch `main` & `firebase-auth`:**
   ```bash
   git add -A
   git commit -m "docs: update project files"
   git push origin main firebase-auth
   ```

---

## Langkah Menjalankan & Menyelesaikan Aktivasi Cloud Firestore

1. **Clone repository & install dependensi:**
   ```bash
   git clone https://github.com/ImanuelSalvador/Tugas-Hybrid.git
   cd Tugas-Hybrid
   npm install
   ```

2. **Aktifkan Cloud Firestore API (wajib 1 kali di Google Cloud / Firebase Console):**
   Buka tautan berikut dengan akun Google proyek `apps-hybrid`, lalu klik **Enable**:
   https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=apps-hybrid

   Setelah aktif, database `(default)` otomatis ter-deploy bersama aturan keamanan dan auth:
   ```bash
   npx -y firebase-tools@latest deploy --only firestore,auth --project apps-hybrid
   ```

3. **Jalankan aplikasi React Native:**
   ```bash
   npx tsc --noEmit
   npx expo start
   ```
   Tekan `w` untuk membuka di **Expo Web** (`http://localhost:8081`), tekan `a` untuk membuka di Android Emulator, atau scan QR Code lewat **Expo Go**.
