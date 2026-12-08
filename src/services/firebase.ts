/**
 * @file firebase.ts
 * @description Standalone Firebase SDK initialization for React Native Expo.
 * Configures Firebase Auth with AsyncStorage persistence and Cloud Firestore.
 */

import { Platform } from 'react-native';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import * as firebaseAuth from 'firebase/auth';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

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
 * Web OAuth Client ID retrieved from Firebase project `apps-hybrid` (google-services.json).
 * Required by expo-auth-session Google provider to mint an ID token for Firebase Auth.
 */
export const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  '552655351129-f0tr4jm27cgb01ffduhiviihnp0tosg0.apps.googleusercontent.com';

export const GOOGLE_ANDROID_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID;

const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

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

const firestoreDatabaseId = process.env.EXPO_PUBLIC_FIRESTORE_DATABASE_ID;
export const db: Firestore = firestoreDatabaseId
  ? getFirestore(app, firestoreDatabaseId)
  : getFirestore(app);

export const auth: Auth = authInstance;
export { app };
