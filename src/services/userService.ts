import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { AppUser } from '../types'

const USERS = 'users'

/** Fetch a user profile document, or null if it doesn't exist. */
export async function getProfile(userId: string): Promise<AppUser | null> {
  const snap = await getDoc(doc(db, USERS, userId))
  return snap.exists() ? (snap.data() as AppUser) : null
}

/** Create the profile doc for a newly registered user (id == auth uid). */
export async function createProfile(params: {
  userId: string
  username: string
  email: string
  profilePic?: string
  bio?: string
}): Promise<void> {
  await setDoc(doc(db, USERS, params.userId), {
    userId: params.userId,
    username: params.username,
    email: params.email,
    profilePic: params.profilePic ?? '',
    bio: params.bio ?? '',
    createdAt: serverTimestamp(),
  })
}

/** Create the profile only if it doesn't already exist (used for Google sign-in). */
export async function ensureProfile(params: {
  userId: string
  username: string
  email: string
  profilePic?: string
}): Promise<void> {
  const existing = await getProfile(params.userId)
  if (!existing) await createProfile(params)
}

export async function updateProfile(
  userId: string,
  data: Partial<Pick<AppUser, 'username' | 'bio' | 'profilePic'>>,
): Promise<void> {
  await updateDoc(doc(db, USERS, userId), data)
}
