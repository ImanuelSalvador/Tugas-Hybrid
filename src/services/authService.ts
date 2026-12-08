/**
 * @file authService.ts
 * @description Firebase Authentication service supporting:
 * 1. Email/Password Registration + Mandatory Email Verification (`sendEmailVerification`)
 * 2. Email/Password Sign-In with `reload()` verification check
 * 3. Google Account Sign-In (`GoogleAuthProvider.credential`)
 * 4. Automatic Firestore user profile synchronization (`users/{uid}`)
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

export async function loginWithEmailPassword(email: string, password: string): Promise<User> {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  await credential.user.reload();
  const refreshedUser = auth.currentUser || credential.user;

  const profile = toStudentProfile(refreshedUser);
  await upsertUserProfileDocument(profile, false).catch(() => undefined);
  return refreshedUser;
}

export async function signInWithGoogleIdToken(idToken: string): Promise<User> {
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const credential = await signInWithCredential(auth, googleCredential);
  const user = credential.user;

  const profile = toStudentProfile(user, { provider: 'google.com' });
  await upsertUserProfileDocument(profile, false).catch(() => undefined);
  return user;
}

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

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('Tidak ada sesi pengguna aktif.');
  }
  await sendEmailVerification(auth.currentUser);
}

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

export async function logoutFirebase(): Promise<void> {
  await signOut(auth);
}
