/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface CloudJournalRecord {
  id: string;
  ownerId: string;
  practicalId: string;
  practicalTitle: string;
  verifiedResult: string;
  note?: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface CloudClassroomMeta {
  code: string;
  teacherUid: string;
  teacherName: string;
  className: string;
  assignedPracticals: string[];
  createdAtIso: string;
}

export interface CloudClassroomSubmission {
  id: string;
  roomCode: string;
  studentUid: string;
  studentName: string;
  rollNo: string;
  practicalId: string;
  practicalTitle: string;
  verifiedResult: string;
  quizScore?: string;
  submittedAtIso: string;
}

function sanitizeId(raw: string, fallback = 'rec_default'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function normalizeRoomCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
}

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val && typeof (val as any).toDate === 'function') {
    try {
      return (val as any).toDate().toISOString();
    } catch {
      return new Date().toISOString();
    }
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

export function subscribeUserJournal(
  uid: string,
  onData: (records: CloudJournalRecord[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const path = `users/${uid}/journal`;
  const q = query(collection(db, 'users', uid, 'journal'), orderBy('updatedAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: CloudJournalRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          practicalId: String(data.practicalId || 'ohms_law'),
          practicalTitle: String(data.practicalTitle || data.practicalId || 'Practical'),
          verifiedResult: String(data.verifiedResult || ''),
          note: typeof data.note === 'string' ? data.note : undefined,
          createdAtIso: toIsoString(data.createdAt),
          updatedAtIso: toIsoString(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // telemetry logged
      }
    }
  );
}

export async function saveJournalRecordToCloud(
  uid: string,
  input: {
    recordId: string;
    practicalId: string;
    practicalTitle: string;
    verifiedResult: string;
    note?: string;
  }
): Promise<void> {
  const cleanId = sanitizeId(input.recordId, `rec_${Date.now()}`);
  const cleanPracticalId = sanitizeId(input.practicalId, 'ohms_law').slice(0, 64);
  const cleanTitle = (input.practicalTitle || cleanPracticalId).trim().slice(0, 160) || 'Practical';
  const cleanResult = (input.verifiedResult || 'Verified').trim().slice(0, 400) || 'Verified';
  const cleanNote = typeof input.note === 'string' ? input.note.trim().slice(0, 800) : undefined;

  const docPath = `users/${uid}/journal/${cleanId}`;
  const docRef = doc(db, 'users', uid, 'journal', cleanId);

  try {
    const existing = await getDoc(docRef);
    if (existing.exists()) {
      const updatePayload: Record<string, unknown> = {
        practicalTitle: cleanTitle,
        verifiedResult: cleanResult,
        updatedAt: serverTimestamp(),
      };
      if (cleanNote !== undefined) {
        updatePayload.note = cleanNote;
      }
      await updateDoc(docRef, updatePayload);
    } else {
      const createPayload: Record<string, unknown> = {
        ownerId: uid,
        practicalId: cleanPracticalId,
        practicalTitle: cleanTitle,
        verifiedResult: cleanResult,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (cleanNote !== undefined) {
        createPayload.note = cleanNote;
      }
      await setDoc(docRef, createPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export async function deleteJournalRecordFromCloud(uid: string, recordId: string): Promise<void> {
  const cleanId = sanitizeId(recordId);
  const docPath = `users/${uid}/journal/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'journal', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function createCloudClassroom(input: {
  teacherUid: string;
  teacherName: string;
  className: string;
  roomCode?: string;
  assignedPracticals?: string[];
}): Promise<CloudClassroomMeta> {
  const generated = Math.random().toString(36).substring(2, 8).toUpperCase().replace(/[^A-Z0-9]/g, 'X');
  let cleanCode = normalizeRoomCode(input.roomCode || '');
  if (cleanCode.length < 4) {
    cleanCode = `LAB${generated}`.slice(0, 6);
  }

  const docPath = `classrooms/${cleanCode}`;
  const docRef = doc(db, 'classrooms', cleanCode);
  const cleanPracticals = (input.assignedPracticals || ['ohms_law', 'redox_titration_mohr', 'prism_deviation'])
    .map((p) => sanitizeId(p, 'ohms_law').slice(0, 64))
    .slice(0, 15);

  const payload = {
    code: cleanCode,
    teacherUid: input.teacherUid,
    teacherName: (input.teacherName || 'Instructor').trim().slice(0, 80) || 'Instructor',
    className: (input.className || 'Class 12 Science').trim().slice(0, 120) || 'Class 12 Science',
    assignedPracticals: cleanPracticals,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return {
      code: cleanCode,
      teacherUid: input.teacherUid,
      teacherName: payload.teacherName,
      className: payload.className,
      assignedPracticals: cleanPracticals,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function getCloudClassroom(roomCode: string): Promise<CloudClassroomMeta | null> {
  const cleanCode = normalizeRoomCode(roomCode);
  if (cleanCode.length < 4) return null;
  const docPath = `classrooms/${cleanCode}`;
  try {
    const snap = await getDoc(doc(db, 'classrooms', cleanCode));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      code: cleanCode,
      teacherUid: String(data.teacherUid || ''),
      teacherName: String(data.teacherName || 'Instructor'),
      className: String(data.className || cleanCode),
      assignedPracticals: Array.isArray(data.assignedPracticals) ? data.assignedPracticals.map(String) : [],
      createdAtIso: toIsoString(data.createdAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function submitToCloudClassroom(input: {
  roomCode: string;
  studentUid: string;
  studentName: string;
  rollNo: string;
  practicalId: string;
  practicalTitle: string;
  verifiedResult: string;
  quizScore?: string;
}): Promise<string> {
  const cleanCode = normalizeRoomCode(input.roomCode);
  if (cleanCode.length < 4) {
    throw new Error('Classroom code must be 4-10 alphanumeric characters.');
  }
  const submissionId = sanitizeId(`sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const docPath = `classrooms/${cleanCode}/submissions/${submissionId}`;

  const payload: Record<string, unknown> = {
    roomCode: cleanCode,
    studentUid: input.studentUid,
    studentName: (input.studentName || 'Student').trim().slice(0, 80) || 'Student',
    rollNo: (input.rollNo || '01').trim().slice(0, 30) || '01',
    practicalId: sanitizeId(input.practicalId, 'ohms_law').slice(0, 64),
    practicalTitle: (input.practicalTitle || input.practicalId).trim().slice(0, 160) || 'Practical',
    verifiedResult: (input.verifiedResult || 'Completed').trim().slice(0, 400) || 'Completed',
    submittedAt: serverTimestamp(),
  };
  if (input.quizScore && input.quizScore.trim()) {
    payload.quizScore = input.quizScore.trim().slice(0, 40);
  }

  try {
    await setDoc(doc(db, 'classrooms', cleanCode, 'submissions', submissionId), payload);
    return submissionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export function subscribeClassroomSubmissions(
  roomCode: string,
  currentUid: string,
  isTeacher: boolean,
  onData: (submissions: CloudClassroomSubmission[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const cleanCode = normalizeRoomCode(roomCode);
  const path = `classrooms/${cleanCode}/submissions`;
  const baseCol = collection(db, 'classrooms', cleanCode, 'submissions');
  const q = isTeacher
    ? query(baseCol, orderBy('submittedAt', 'desc'), limit(100))
    : query(baseCol, where('studentUid', '==', currentUid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: CloudClassroomSubmission[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          roomCode: String(data.roomCode || cleanCode),
          studentUid: String(data.studentUid || ''),
          studentName: String(data.studentName || 'Student'),
          rollNo: String(data.rollNo || '01'),
          practicalId: String(data.practicalId || ''),
          practicalTitle: String(data.practicalTitle || ''),
          verifiedResult: String(data.verifiedResult || ''),
          quizScore: typeof data.quizScore === 'string' ? data.quizScore : undefined,
          submittedAtIso: toIsoString(data.submittedAt),
        };
      });
      list.sort((a, b) => new Date(b.submittedAtIso).getTime() - new Date(a.submittedAtIso).getTime());
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch {
        // telemetry logged
      }
    }
  );
}
