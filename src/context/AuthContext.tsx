/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  auth,
  db,
  signInWithGooglePopup,
  signOutFirebase,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import { appStorage } from '../lib/storage';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  syncPrivateProfile: (overrides?: {
    displayName?: string;
    rollNo?: string;
    schoolName?: string;
  }) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function clampStr(value: string | undefined | null, fallback: string, maxLen: number): string {
  const cleaned = (value || '').trim();
  const safe = cleaned.length > 0 ? cleaned : fallback;
  return safe.slice(0, maxLen);
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncPrivateProfile = useCallback(
    async (overrides?: {
      displayName?: string;
      rollNo?: string;
      schoolName?: string;
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.emailVerified) return;

      const profilePath = `users/${currentUser.uid}/private/profile`;
      const profileRef = doc(db, 'users', currentUser.uid, 'private', 'profile');
      const localProfile = appStorage.getProfile('en');

      const displayName = clampStr(
        overrides?.displayName ?? currentUser.displayName ?? localProfile.name,
        'SciLab Learner',
        100
      );
      const rollNo = clampStr(overrides?.rollNo ?? localProfile.rollNo, '01', 30);
      const schoolName = clampStr(
        overrides?.schoolName ?? localProfile.school,
        'SciLab 12 Science Academy',
        120
      );

      const payload: Record<string, unknown> = {
        uid: currentUser.uid,
        displayName,
        rollNo,
        schoolName,
        updatedAt: serverTimestamp(),
      };
      if (currentUser.email) {
        payload.email = clampStr(currentUser.email, '', 150);
      }

      try {
        await setDoc(profileRef, payload, { merge: true });
        appStorage.saveProfile({
          name: displayName,
          rollNo,
          school: schoolName,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, profilePath);
      }
    },
    []
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser && nextUser.emailVerified) {
        const profilePath = `users/${nextUser.uid}/private/profile`;
        try {
          const profileRef = doc(db, 'users', nextUser.uid, 'private', 'profile');
          const snap = await getDoc(profileRef);
          if (snap.exists()) {
            const data = snap.data();
            appStorage.saveProfile({
              name: typeof data.displayName === 'string' ? data.displayName : undefined,
              rollNo: typeof data.rollNo === 'string' ? data.rollNo : undefined,
              school: typeof data.schoolName === 'string' ? data.schoolName : undefined,
            });
          } else {
            await syncPrivateProfile();
          }
        } catch (err) {
          // Log without crashing root provider on initial background sync
          console.error('Profile bootstrap skipped:', err);
          if (err instanceof Error && err.message.includes('permission-denied')) {
            try {
              handleFirestoreError(err, OperationType.GET, profilePath);
            } catch {
              // handled telemetry
            }
          }
        }
      }
    });

    return () => unsubscribe();
  }, [syncPrivateProfile]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithGooglePopup();
      if (cred.user) {
        await syncPrivateProfile({
          displayName: cred.user.displayName || undefined,
        });
      }
      return cred.user;
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup was blocked by the browser. Please allow popups for this site.');
      } else {
        setAuthError(err?.message || 'Google sign-in failed.');
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [syncPrivateProfile]);

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutFirebase();
    } catch (err: any) {
      setAuthError(err?.message || 'Sign-out failed.');
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        authLoading,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOutUser,
        syncPrivateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
