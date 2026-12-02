/**
 * @file firestoreService.ts
 * @description Cloud Firestore data access layer strictly aligned with firestore.rules schemas:
 * - users/{userId}
 * - users/{userId}/bookmarks/{courseId}
 * - users/{userId}/rpsProgress/{courseId}
 * - users/{userId}/quizAttempts/{attemptId}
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
    ...(prev.createdAt ? { createdAt: prev.createdAt } : {}),
    updatedAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });
}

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

export async function fetchUserBookmarkIds(uid: string): Promise<Set<string>> {
  const colRef = collection(db, 'users', uid, 'bookmarks');
  const snap = await getDocs(colRef);
  const ids = new Set<string>();
  snap.forEach((d) => ids.add(d.id));
  return ids;
}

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
