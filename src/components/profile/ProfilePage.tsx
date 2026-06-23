import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { getProfile } from '../../services/userService'
import { getUserVideos, deleteVideo } from '../../services/videoService'
import { signOut } from '../../services/authService'
import type { AppUser, Video } from '../../types'
import VideoGrid from './VideoGrid'

export default function ProfilePage() {
  const { userId: routeUserId } = useParams()
  const { firebaseUser } = useAuth()

  // No :userId in the route means "my profile".
  const userId = routeUserId ?? firebaseUser?.uid ?? ''
  const isOwner = !!firebaseUser && firebaseUser.uid === userId

  const [profile, setProfile] = useState<AppUser | null>(null)
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError('')
    // Load identity and videos independently: a failing video query (e.g. the
    // composite index is still building) must not blank out the profile header.
    try {
      setProfile(await getProfile(userId))
    } catch (err) {
      console.warn('[profile] failed to load profile doc:', err)
    }
    try {
      setVideos(await getUserVideos(userId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load videos.')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    // Standard fetch-on-mount/param-change; load() manages its own loading flag.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  async function handleDelete(video: Video) {
    if (!confirm('Delete this video?')) return
    const prev = videos
    setVideos((vs) => vs.filter((v) => v.videoId !== video.videoId)) // optimistic
    try {
      await deleteVideo(video)
    } catch {
      setVideos(prev) // rollback on failure
      alert('Could not delete the video.')
    }
  }

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-black text-white/50">
        Loading…
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-black px-4 pb-24 pt-8">
      <div className="mx-auto max-w-md">
        <div className="flex flex-col items-center gap-3">
          <div className="h-24 w-24 overflow-hidden rounded-full bg-white/10">
            {profile?.profilePic ? (
              <img
                src={profile.profilePic}
                alt=""
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-3xl text-white/40">
                {(profile?.username ?? '?').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <h1 className="text-xl font-bold">@{profile?.username ?? 'unknown'}</h1>
          {profile?.bio && (
            <p className="text-center text-sm text-white/70">{profile.bio}</p>
          )}
          <p className="text-sm text-white/40">
            {videos.length} {videos.length === 1 ? 'video' : 'videos'}
          </p>

          {isOwner && (
            <button
              onClick={() => signOut()}
              className="rounded-xl border border-white/20 px-4 py-2 text-sm font-medium hover:bg-white/10"
            >
              Sign out
            </button>
          )}
        </div>

        {error && <ErrorNotice message={error} />}

        <div className="mt-8">
          <VideoGrid
            videos={videos}
            canDelete={isOwner}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  )
}

/** Renders an error and, if it contains a URL (e.g. the Firestore index link),
 *  makes that URL a clickable link. */
function ErrorNotice({ message }: { message: string }) {
  const match = message.match(/https?:\/\/\S+/)
  return (
    <p className="mt-6 break-words text-center text-sm text-red-400">
      {match ? message.replace(match[0], '') : message}
      {match && (
        <a
          href={match[0]}
          target="_blank"
          rel="noreferrer"
          className="font-semibold underline"
        >
          Create the index →
        </a>
      )}
    </p>
  )
}
