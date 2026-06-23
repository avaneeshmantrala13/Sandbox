import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useVideoFeed } from '../../hooks/useVideoFeed'
import { useAutoplayObserver } from '../../hooks/useAutoplayObserver'
import VideoCard from './VideoCard'

export default function FeedPage() {
  const { videos, loading, hasMore, error, loadMore } = useVideoFeed()
  const registerVideo = useAutoplayObserver(0.6)
  const sentinelRef = useRef<HTMLDivElement | null>(null)

  // Infinite scroll: load the next page when the bottom sentinel appears.
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) void loadMore()
      },
      { rootMargin: '600px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [loadMore])

  if (!loading && videos.length === 0) {
    return (
      <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-black px-6 text-center">
        <p className="text-lg font-semibold">No videos yet</p>
        <p className="text-sm text-white/50">Be the first to post something.</p>
        <Link
          to="/upload"
          className="rounded-xl bg-rose-500 px-6 py-3 font-semibold"
        >
          Create a video
        </Link>
      </div>
    )
  }

  return (
    <div className="h-dvh snap-y snap-mandatory overflow-y-scroll bg-black">
      {videos.map((v) => (
        <VideoCard key={v.videoId} video={v} registerVideo={registerVideo} />
      ))}

      {/* Sentinel + loading state live in their own scroll slide so they don't
          overlap a video card. */}
      {hasMore && (
        <div
          ref={sentinelRef}
          className="flex h-16 items-center justify-center text-sm text-white/40"
        >
          {loading ? 'Loading…' : ''}
        </div>
      )}

      {error && (
        <div className="flex h-16 items-center justify-center text-sm text-red-400">
          {error}
        </div>
      )}
    </div>
  )
}
