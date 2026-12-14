/**
 * @file authService.ts
 * @description Layanan autentikasi Firebase lengkap yang menangani:
 * 1. Registrasi Email/Password + pengiriman link Verifikasi Email wajib (`sendEmailVerification`)
 * 2. Login Email/Password dengan sinkronisasi status `reload()` terbaru
 * 3. Google Sign-In Native (via OAuth ID Token) dan Web (via Popup `signInWithPopup`)
 * 4. Pemetaan objek Firebase `User` menjadi `StudentProfile` dan sinkronisasi otomatis ke Firestore (`users/{uid}`)
 */

import * as firebaseAuth from 'firebase/auth';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  signInWithCredential,
  GoogleAuthProvider,
  updateProfile,
  signOut,
  type Auth,
  type User,
  type UserCredential,
} from 'firebase/auth';
import { auth } from './firebase';
import { upsertUserProfileDocument } from './firestoreService';
import type { AuthProviderType, StudentProfile } from '../data/coursesData';

export interface RegisterEmailPayload {
  name: string;
  studentId: string;
  email: string;
  password: string;
}

/**
 * Menerjemahkan kode error teknis Firebase Auth menjadi pesan berbahasa Indonesia yang mudah dipahami pengguna.
 * Catatan (Non-obvious): Firebase terbaru mengaktifkan Email Enumeration Protection sehingga salah password
 * dan email tidak terdaftar sama-sama mengembalikan kode `auth/invalid-credential`.
 */
export function mapAuthErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar. Silakan masuk (Login) atau gunakan Google Sign-In.';
    case 'auth/invalid-email':
      return 'Format alamat email tidak valid.';
    case 'auth/weak-password':
      return 'Kata sandi terlalu lemah (minimal 6 karakter).';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau kata sandi salah. Periksa kembali kredensial Anda.';
    case 'auth/too-many-requests':
      return 'Terlalu banyak percobaan. Tunggu beberapa saat sebelum mencoba lagi.';
    case 'auth/network-request-failed':
      return 'Koneksi internet bermasalah. Pastikan perangkat terhubung ke jaringan.';
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console.';
    default:
      return (err as { message?: string })?.message || 'Terjadi kesalahan autentikasi Firebase.';
  }
}

/**
 * Mengonversi objek bawaan Firebase `User` menjadi struktur data akademik `StudentProfile`.
 * Menentukan provider aktif (`google.com` atau `password`) dari `user.providerData` serta menyediakan
 * nilai awal akademik BINUS bila belum tersimpan di Firestore.
 */
export function toStudentProfile(user: User, extra?: Partial<StudentProfile>): StudentProfile {
  const providerId = user.providerData[0]?.providerId;
  const provider: AuthProviderType =
    providerId === 'google.com' ? 'google.com' : 'password';

  return {
    uid: user.uid,
    name: extra?.name || user.displayName || user.email?.split('@')[0] || 'Mahasiswa BINUS',
    studentId: extra?.studentId || '2802458592',
    username: extra?.username || user.email?.split('@')[0] || user.uid.slice(0, 8),
    email: user.email || extra?.email || '',
    provider,
    emailVerified: user.emailVerified,
    photoURL: user.photoURL || '',
    institution: extra?.institution || 'BINUS University Semarang',
    major: extra?.major || 'Computer Science - Hybrid Application Development',
    classGroup: extra?.classGroup || 'LA95',
    semester: extra?.semester ?? 4,
    gpa: extra?.gpa ?? 3.85,
    completedCredits: extra?.completedCredits ?? 72,
  };
}

/**
 * Mendaftarkan akun baru berbasis Email/Password dan langsung mengirim email verifikasi.
 * Urutan eksekusi disusun khusus:
 * 1. Buat akun di Firebase Auth (`createUserWithEmailAndPassword`).
 * 2. Set `displayName` lewat `updateProfile` agar nama mahasiswa langsung tercatat di Auth Console.
 * 3. Kirim tautan verifikasi resmi lewat `sendEmailVerification`.
 * 4. Simpan profil awal ke Firestore (`users/{uid}`). Diizinkan oleh `firestore.rules` sebelum verifikasi
 *    karena rule `/users/{userId}` hanya mengecek `isOwner(userId)` (bukan `isVerifiedOwner`),
 *    dan `.catch(() => undefined)` menjaga alur registrasi Auth tetap lanjut bila jaringan Firestore sibuk.
 */
export async function registerWithEmailVerification(payload: RegisterEmailPayload): Promise<User> {
  const credential = await createUserWithEmailAndPassword(
    auth,
    payload.email.trim(),
    payload.password
  );
  const user = credential.user;

  await updateProfile(user, { displayName: payload.name.trim() });
  await sendEmailVerification(user);

  const profile = toStudentProfile(user, {
    name: payload.name.trim(),
    studentId: payload.studentId.trim(),
    email: payload.email.trim(),
    provider: 'password',
  });

  await upsertUserProfileDocument(profile, true).catch(() => undefined);
  return user;
}

/**
 * Login menggunakan Email dan Password, lalu menyegarkan status akun dari server Firebase.
 * PENTING (Non-obvious): Memanggil `credential.user.reload()` memastikan nilai `emailVerified`
 * yang terbaca merupakan status terbaru dari server Firebase, bukan cache token lokal yang mungkin usang.
 */
export async function loginWithEmailPassword(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  await credential.user.reload();
  const refreshedUser = auth.currentUser || credential.user;

  const profile = toStudentProfile(refreshedUser);
  await upsertUserProfileDocument(profile, false).catch(() => undefined);
  return refreshedUser;
}

/**
 * Menukarkan Google OpenID `id_token` (hasil OAuth `expo-auth-session` di Android/iOS)
 * menjadi sesi terautentikasi Firebase melalui `GoogleAuthProvider.credential` + `signInWithCredential`.
 */
export async function signInWithGoogleIdToken(idToken: string): Promise<User> {
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const credential = await signInWithCredential(auth, googleCredential);
  const user = credential.user;

  const profile = toStudentProfile(user, { provider: 'google.com' });
  await upsertUserProfileDocument(profile, false).catch(() => undefined);
  return user;
}

/**
 * Google Sign-In khusus platform Web menggunakan jendela popup browser (`signInWithPopup`).
 * Parameter `{ prompt: 'select_account' }` memaksa pemilih akun Google selalu muncul agar pengguna
 * dapat mengganti akun dengan mudah saat demonstrasi/pengujian. Diambil dinamis dari namespace `firebaseAuth`
 * agar tidak memicu error tipe TypeScript saat dikompilasi di lingkungan React Native murni.
 */
export async function signInWithGoogleWebPopup(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const popupSignIn = (firebaseAuth as Record<string, unknown>).signInWithPopup as
    | ((a: Auth, p: GoogleAuthProvider) => Promise<UserCredential>)
    | undefined;
  if (typeof popupSignIn !== 'function') {
    throw new Error('Google Sign-In popup hanya tersedia di browser web.');
  }
  const credential = await popupSignIn(auth, provider);
  const user = credential.user;

  const profile = toStudentProfile(user, { provider: 'google.com' });
  await upsertUserProfileDocument(profile, false).catch(() => undefined);
  return user;
}

/** Mengirim ulang tautan verifikasi email kepada pengguna yang sedang login namun belum terverifikasi. */
export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Tidak ada sesi pengguna aktif.');
  }
  await sendEmailVerification(auth.currentUser);
}

/**
 * Mengecek ulang status verifikasi email langsung ke server Firebase Auth.
 * PENTING (Non-obvious): Mengklik link verifikasi di email hanya mengubah status di server Firebase Auth;
 * aplikasi klien tidak otomatis tahu sampai `auth.currentUser.reload()` dipanggil untuk menarik profil & token baru.
 * Jika sudah terverifikasi, field `emailVerified: true` ikut disinkronkan ke dokumen Firestore `users/{uid}`.
 */
export async function checkVerificationStatus(): Promise<{ user: User | null; verified: boolean }> {
  if (!auth.currentUser) {
    return { user: null, verified: false };
  }
  await auth.currentUser.reload();
  const refreshed = auth.currentUser;
  if (refreshed && refreshed.emailVerified) {
    await upsertUserProfileDocument(toStudentProfile(refreshed), false).catch(() => undefined);
  }
  return { user: refreshed, verified: Boolean(refreshed?.emailVerified) };
}

/** Mengakhiri sesi Firebase Auth lokal & me-reset listener `onAuthStateChanged` ke null. */
export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}
