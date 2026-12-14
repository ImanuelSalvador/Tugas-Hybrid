/**
 * @file firestoreService.ts
 * @description Lapisan akses data Cloud Firestore yang seluruh field dan strukturnya
 * dirancang presisi mengikuti aturan validasi skema pada `firestore.rules`:
 * - `users/{userId}`
 * - `users/{userId}/bookmarks/{courseId}`
 * - `users/{userId}/rpsProgress/{courseId}`
 * - `users/{userId}/quizAttempts/{attemptId}`
 */

import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
  addDoc,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import type { QuizAttemptRecord, StudentProfile } from '../data/coursesData';

/**
 * Membuat atau memperbarui dokumen profil mahasiswa di `users/{uid}`.
 * PENTING (Non-obvious):
 * 1. Mengapa harus `getDoc(userRef)` lebih dulu sebelum `setDoc`? Karena `firestore.rules` menegakkan
 *    `immutableIfPreviouslySet('createdAt')` sehingga update ulang tidak boleh mengubah/menghapus
 *    timestamp `createdAt` lama. Dengan membaca dokumen yang ada, `prev.createdAt` bisa dipertahankan utuh.
 * 2. Pada login ulang (`!isNewRegistration`), data akademik existing (`prev.name`, `prev.studentId`, dll.)
 *    dipertahankan sebagai prioritas agar tidak tertimpa nilai default fallback.
 */
export async function upsertUserProfileDocument(
  profile: StudentProfile,
  isNewRegistration: boolean
): Promise<void> {
  if (!profile.uid || !profile.email) return;

  const userRef = doc(db, 'users', profile.uid);
  const existingSnap = await getDoc(userRef);

  if (!existingSnap.exists() || isNewRegistration) {
    await setDoc(userRef, {
      uid: profile.uid,
      email: profile.email,
      name: profile.name || 'Mahasiswa BINUS',
      provider: profile.provider || 'password',
      emailVerified: Boolean(profile.emailVerified),
      photoURL: profile.photoURL || '',
      studentId: profile.studentId || '2802458592',
      username: profile.username || profile.email.split('@')[0],
      institution: profile.institution || 'BINUS University Semarang',
      major: profile.major || 'Computer Science - Hybrid Application Development',
      classGroup: profile.classGroup || 'LA95',
      semester: profile.semester ?? 4,
      gpa: profile.gpa ?? 3.85,
      completedCredits: profile.completedCredits ?? 72,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
    return;
  }

  const prev = existingSnap.data();
  await setDoc(userRef, {
    uid: profile.uid,
    email: profile.email,
    name: prev.name || profile.name,
    provider: profile.provider || prev.provider || 'password',
    emailVerified: Boolean(profile.emailVerified),
    photoURL: profile.photoURL || prev.photoURL || '',
    studentId: prev.studentId || profile.studentId || '2802458592',
    username: prev.username || profile.username || '',
    institution: prev.institution || profile.institution || 'BINUS University Semarang',
    major: prev.major || profile.major || 'Computer Science - Hybrid Application Development',
    classGroup: prev.classGroup || profile.classGroup || 'LA95',
    semester: prev.semester ?? profile.semester ?? 4,
    gpa: prev.gpa ?? profile.gpa ?? 3.85,
    completedCredits: prev.completedCredits ?? profile.completedCredits ?? 72,
    // Sertakan kembali `createdAt` lama bila ada agar lolos validasi `immutableIfPreviouslySet('createdAt')`
    ...(prev.createdAt ? { createdAt: prev.createdAt } : {}),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });
}

/** Mengambil dokumen profil mahasiswa dari Firestore `users/{uid}` untuk menghidrasi UI setelah login. */
export async function fetchUserProfileFromFirestore(uid: string): Promise<StudentProfile | null> {
  const userRef = doc(db, 'users', uid);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid: data.uid,
    name: data.name,
    studentId: data.studentId || '2802458592',
    username: data.username || '',
    email: data.email,
    provider: data.provider,
    emailVerified: Boolean(data.emailVerified),
    photoURL: data.photoURL || '',
    institution: data.institution,
    major: data.major,
    classGroup: data.classGroup,
    semester: data.semester,
    gpa: data.gpa,
    completedCredits: data.completedCredits,
  };
}

/** Mengambil seluruh ID mata kuliah yang di-bookmark oleh pengguna dalam bentuk `Set<string>` agar lookup O(1). */
export async function fetchUserBookmarkIds(uid: string): Promise<Set<string>> {
  const colRef = collection(db, 'users', uid, 'bookmarks');
  const snap = await getDocs(colRef);
  const ids = new Set<string>();
  snap.forEach((d) => ids.add(d.id));
  return ids;
}

/**
 * Menyimpan atau menghapus bookmark mata kuliah pada `users/{uid}/bookmarks/{courseId}`.
 * Jika `isSaved === false`, dokumen langsung dihapus dengan `deleteDoc`. Jika disimpan, seluruh field
 * mematuhi whitelist `hasOnlyAllowedFields` di `firestore.rules` dan mempertahankan `prevCreatedAt`.
 */
export async function setCourseBookmarkInFirestore(
  uid: string,
  course: { id: string; title: string; code: string; category: string },
  isSaved: boolean
): Promise<void> {
  const docRef = doc(db, 'users', uid, 'bookmarks', course.id);
  if (!isSaved) {
    await deleteDoc(docRef);
    return;
  }

  const existing = await getDoc(docRef);
  const prevCreatedAt = existing.exists() ? existing.data().createdAt : undefined;

  await setDoc(docRef, {
    courseId: course.id,
    uid,
    bookmarked: true,
    tersimpan: true,
    saved: true,
    title: course.title,
    code: course.code,
    category: course.category,
    createdAt: prevCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Memuat progres checklist mingguan RPS dari `users/{uid}/rpsProgress/{courseId}`
 * dan mengonversi key string Firestore (`"1"`, `"2"`) kembali menjadi key angka (`1`, `2`) untuk state React.
 */
export async function fetchRpsProgressFromFirestore(
  uid: string,
  courseId: string
): Promise<Record<number, boolean> | null> {
  const docRef = doc(db, 'users', uid, 'rpsProgress', courseId);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  const rawMap = snap.data().checkedWeeks as Record<string, boolean> | undefined;
  if (!rawMap) return null;

  const converted: Record<number, boolean> = {};
  Object.entries(rawMap).forEach(([k, v]) => {
    const num = Number(k);
    if (!Number.isNaN(num)) converted[num] = Boolean(v);
  });
  return converted;
}

/**
 * Menyimpan progres checklist RPS ke Firestore.
 * Key minggu diubah ke string (`String(k)`) karena Firestore Map mensyaratkan key bertipe string,
 * sekaligus menyimpan array `completedWeeks` dan persentase kelulusan `progressPercent` (0..100).
 */
export async function saveRpsProgressToFirestore(
  uid: string,
  courseId: string,
  checkedWeeksMap: Record<number, boolean>,
  totalWeeks: number
): Promise<void> {
  const docRef = doc(db, 'users', uid, 'rpsProgress', courseId);
  const existing = await getDoc(docRef);
  const prevCreatedAt = existing.exists() ? existing.data().createdAt : undefined;

  const stringKeyMap: Record<string, boolean> = {};
  const completedWeeks: number[] = [];
  Object.entries(checkedWeeksMap).forEach(([k, v]) => {
    stringKeyMap[String(k)] = Boolean(v);
    if (v) completedWeeks.push(Number(k));
  });

  const progressPercent =
    totalWeeks > 0 ? Math.min(100, Math.round((completedWeeks.length / totalWeeks) * 100)) : 0;

  await setDoc(docRef, {
    courseId,
    uid,
    checkedWeeks: stringKeyMap,
    completedWeeks,
    progressPercent,
    progresPercent: progressPercent,
    createdAt: prevCreatedAt || serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

/**
 * Menambahkan dokumen riwayat pengerjaan kuis baru ke subkoleksi `users/{uid}/quizAttempts` via `addDoc`.
 * Menyertakan durasi pengerjaan (`300 - remainingSeconds`) dan status kelulusan minimal KKM `>= 70`.
 */
export async function saveQuizAttemptToFirestore(
  uid: string,
  payload: {
    courseId: string;
    score: number;
    correctCount: number;
    totalQuestions: number;
    answeredCount: number;
    remainingSeconds: number;
  }
): Promise<void> {
  const colRef = collection(db, 'users', uid, 'quizAttempts');
  await addDoc(colRef, {
    uid,
    courseId: payload.courseId,
    score: payload.score,
    percentage: payload.score,
    correctCount: payload.correctCount,
    correctTotal: payload.correctCount,
    totalQuestions: payload.totalQuestions,
    answeredCount: payload.answeredCount,
    passed: payload.score >= 70,
    durationSeconds: 300 - payload.remainingSeconds,
    remainingSeconds: payload.remainingSeconds,
    createdAt: serverTimestamp(),
    submittedAt: serverTimestamp(),
  });
}

/**
 * Mengambil maksimal 5 riwayat skor kuis terbaru yang diurutkan menurun berdasarkan waktu submit (`createdAt`).
 * Mengonversi objek `Timestamp` Firestore menjadi format tanggal lokal Indonesia (`toLocaleString('id-ID')`).
 */
export async function fetchQuizAttemptsFromFirestore(uid: string): Promise<QuizAttemptRecord[]> {
  const colRef = collection(db, 'users', uid, 'quizAttempts');
  const q = query(colRef, orderBy('createdAt', 'desc'), limit(5));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data();
    const ts = data.createdAt?.toDate ? (data.createdAt.toDate() as Date) : null;
    return {
      id: d.id,
      courseId: data.courseId || 'hybrid-apps-01',
      score: typeof data.score === 'number' ? data.score : Number(data.percentage || 0),
      correctCount: Number(data.correctCount ?? data.correctTotal ?? 0),
      totalQuestions: Number(data.totalQuestions ?? 5),
      passed: Boolean(data.passed),
      createdAtText: ts ? ts.toLocaleString('id-ID') : 'Baru saja',
    };
  });
}
