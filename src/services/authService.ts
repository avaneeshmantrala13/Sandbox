import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as fbSignOut,
  updateProfile as updateAuthProfile,
} from 'firebase/auth'
import { auth, googleProvider } from '../lib/firebase'
import { createProfile, ensureProfile } from './userService'

/** Register with email/password, then create the Firestore profile doc. */
export async function signUpWithEmail(
  email: string,
  password: string,
  username: string,
): Promise<void> {
  const cred = await createUserWithEmailAndPassword(auth, email, password)
  await updateAuthProfile(cred.user, { displayName: username })
  await createProfile({
    userId: cred.user.uid,
    username,
    email: cred.user.email ?? email,
  })
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<void> {
  await signInWithEmailAndPassword(auth, email, password)
}

/**
 * Google sign-in via popup. Creates a profile doc on first sign-in.
 * Popup is the simplest path; on mobile browsers that block it the caller
 * surfaces the error (a redirect flow could be added later).
 */
export async function signInWithGoogle(): Promise<void> {
  const cred = await signInWithPopup(auth, googleProvider)
  const { uid, email, displayName } = cred.user
  await ensureProfile({
    userId: uid,
    username: displayName || email?.split('@')[0] || 'user',
    email: email ?? '',
    profilePic: cred.user.photoURL ?? '',
  })
}

export async function signOut(): Promise<void> {
  await fbSignOut(auth)
}
