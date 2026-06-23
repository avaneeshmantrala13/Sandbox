import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  serverTimestamp,
  type QueryDocumentSnapshot,
  type DocumentData,
} from 'firebase/firestore'
import { db } from '../lib/firebase'
import { putBlob, deleteBlob } from '../lib/blobStore'
import type { Video } from '../types'

const VIDEOS = 'videos'

export const MAX_VIDEO_BYTES = 100 * 1024 * 1024 // 100MB

export interface UploadArgs {
  blob: Blob
  userId: string
  username: string
  caption: string
  /** 0..1 progress callback. Local writes are fast, so this jumps to 1. */
  onProgress?: (fraction: number) => void
}

/**
 * Save a recorded/selected video to local IndexedDB, then write the Firestore
 * metadata doc. Returns the created Video.
 */
export async function uploadVideo({
  blob,
  userId,
  username,
  caption,
  onProgress,
}: UploadArgs): Promise<Video> {
  if (blob.size > MAX_VIDEO_BYTES) {
    throw new Error('Video is too large (max 100MB).')
  }

  const videoId = crypto.randomUUID()
  onProgress?.(0)
  await putBlob(videoId, blob)
  onProgress?.(1)

  const video: Omit<Video, 'createdAt'> = {
    videoId,
    userId,
    username,
    caption,
    mimeType: blob.type || 'video/webm',
  }
  await setDoc(doc(db, VIDEOS, videoId), {
    ...video,
    createdAt: serverTimestamp(),
  })

  return { ...video, createdAt: null }
}

const PAGE_SIZE = 5

export interface FeedPage {
  videos: Video[]
  cursor: QueryDocumentSnapshot<DocumentData> | null
  hasMore: boolean
}

/** Fetch a page of the global feed, newest first, using a cursor. */
export async function getFeedPage(
  cursor: QueryDocumentSnapshot<DocumentData> | null,
): Promise<FeedPage> {
  const base = [collection(db, VIDEOS), orderBy('createdAt', 'desc')] as const
  const q = cursor
    ? query(...base, startAfter(cursor), limit(PAGE_SIZE))
    : query(...base, limit(PAGE_SIZE))

  const snap = await getDocs(q)
  const videos = snap.docs.map((d) => d.data() as Video)
  return {
    videos,
    cursor: snap.docs[snap.docs.length - 1] ?? null,
    hasMore: snap.docs.length === PAGE_SIZE,
  }
}

/** All videos for one user, newest first (requires the composite index). */
export async function getUserVideos(userId: string): Promise<Video[]> {
  const q = query(
    collection(db, VIDEOS),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  )
  const snap = await getDocs(q)
  return snap.docs.map((d) => d.data() as Video)
}

/** Delete a video: local blob first, then the Firestore doc. */
export async function deleteVideo(video: Video): Promise<void> {
  try {
    await deleteBlob(video.videoId)
  } catch (err) {
    console.warn('[deleteVideo] local blob delete failed, continuing:', err)
  }
  await deleteDoc(doc(db, VIDEOS, video.videoId))
}
