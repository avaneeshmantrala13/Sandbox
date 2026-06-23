import type { Timestamp } from 'firebase/firestore'

// Mirrors the PRD `users` collection (+ bio for the profile page).
export interface AppUser {
  userId: string
  username: string
  email: string
  profilePic: string // download URL, '' if none
  bio: string
  createdAt: Timestamp | null
}

// Mirrors the PRD `videos` collection. The raw video bytes are stored locally
// in IndexedDB keyed by `videoId` (Firebase Storage needs the paid plan), so
// the Firestore doc holds metadata only — no download URL.
export interface Video {
  videoId: string
  userId: string
  username: string // denormalised so the feed needs no extra read per video
  caption: string
  mimeType: string // e.g. video/webm — used to play the IndexedDB blob back
  createdAt: Timestamp | null
}
