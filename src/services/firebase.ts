/**
 * @file firebase.ts
 * @description Inisialisasi utama Firebase SDK (Firebase App, Firebase Authentication, dan Cloud Firestore)
 * untuk aplikasi React Native Expo (Android, iOS, dan Web).
 */

import { Platform } from 'react-native';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
// Import namespace penuh `* as firebaseAuth` dibutuhkan untuk mengakses `getReactNativePersistence`
// secara dinamis karena terkadang tidak diekspos di type definitions standar browser.
import * as firebaseAuth from 'firebase/auth';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Konfigurasi proyek Firebase `apps-hybrid`.
 * Menggunakan variabel environment `EXPO_PUBLIC_*` jika tersedia, dengan nilai fallback
 * langsung dari Firebase Console -> Project Settings agar aplikasi bisa langsung berjalan.
 */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'AIzaSyD8aC6pVFgJeI9c4shc5qfyrI3HnLI8Uh8',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'apps-hybrid.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'apps-hybrid',
  storageBucket:
    process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'apps-hybrid.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '552655351129',
  appId:
    process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '1:552655351129:web:ab364916e2c864efc0f048',
};

/**
 * OAuth 2.0 Web Client ID (`client_type: 3`) yang diambil dari Firebase Console / `google-services.json`.
 * PENTING (Non-obvious): Meskipun berjalan di Android/Expo Go, Firebase Auth (`GoogleAuthProvider.credential`)
 * tetap mewajibkan **Web Client ID** agar Google menerbitkan `id_token` dengan audience proyek Firebase ini.
 */
export const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  '552655351129-f0tr4jm27cgb01ffduhiviihnp0tosg0.apps.googleusercontent.com';

/**
 * OAuth 2.0 Android Client ID (`client_type: 1`) dari `google-services.json` proyek `apps-hybrid`
 * yang terikat dengan package `com.binus.happylearn` dan SHA-1 keystore APK.
 */
export const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
  '552655351129-r17mi6qcjr9f5tm0t6urf3pncs4ek0s3.apps.googleusercontent.com';

/**
 * Singleton pattern: mencegah error `Firebase App named '[DEFAULT]' already exists`
 * ketika Expo menjalankan Fast Refresh / Hot Reload selama pengembangan.
 */
const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

/**
 * Inisialisasi Firebase Auth dengan strategi persistensi berbeda per platform:
 * - Di Web (`Platform.OS === 'web'`): `getAuth(app)` otomatis memakai IndexedDB browser.
 * - Di Native (Android/iOS): wajib memakai `initializeAuth` + `getReactNativePersistence(AsyncStorage)`
 *   agar sesi login tetap tersimpan setelah aplikasi ditutup (jika hanya `getAuth()`, sesi hilang saat restart).
 * - Blok `try/catch` mencegah crash `auth/already-initialized` saat Fast Refresh mengeksekusi modul ulang.
 */
let authInstance: Auth;
if (Platform.OS === 'web') {
  authInstance = getAuth(app);
} else {
  try {
    const getRNPersistence = (firebaseAuth as Record<string, any>).getReactNativePersistence;
    authInstance =
      typeof getRNPersistence === 'function'
        ? initializeAuth(app, { persistence: getRNPersistence(AsyncStorage) })
        : getAuth(app);
  } catch {
    authInstance = getAuth(app);
  }
}

/**
 * Instance Cloud Firestore.
 * Secara default mengarah ke database `(default)`, namun bisa diarahkan ke database bernama lain
 * melalui environment variable `EXPO_PUBLIC_FIRESTORE_DATABASE_ID`.
 */
const firestoreDatabaseId = process.env.EXPO_PUBLIC_FIRESTORE_DATABASE_ID;
export const db: Firestore = firestoreDatabaseId
  ? getFirestore(app, firestoreDatabaseId)
  : getFirestore(app);

export const auth: Auth = authInstance;
export { app };
