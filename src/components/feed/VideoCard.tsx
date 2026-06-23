import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Video } from '../../types'
import { useLocalVideoUrl } from '../../hooks/useLocalVideoUrl'

/**
 * One full-screen video in the feed. Bytes are loaded from local IndexedDB;
 * starts muted (browser autoplay policy), tap toggles sound. The autoplay
 * observer is wired via `registerVideo`.
 */
export default function VideoCard({
  video,
  registerVideo,
}: {
  video: Video
  registerVideo: (el: HTMLVideoElement | null) => void
}) {
  const [muted, setMuted] = useState(true)
  const { url, missing } = useLocalVideoUrl(video.videoId)

  return (
    <section className="relative h-dvh w-full snap-start bg-black">
      {url ? (
        <video
          ref={registerVideo}
          src={url}
          loop
          muted={muted}
          playsInline
          onClick={() => setMuted((m) => !m)}
          className="h-full w-full object-contain"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center px-8 text-center text-sm text-white/40">
          {missing
            ? 'This video was posted on another device, so it can’t be played here.'
            : 'Loading…'}
        </div>
      )}

      {/* Bottom gradient + metadata overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pb-24">
        <Link
          to={`/profile/${video.userId}`}
          className="pointer-events-auto font-semibold"
        >
          @{video.username}
        </Link>
        {video.caption && (
          <p className="mt-1 text-sm text-white/90">{video.caption}</p>
        )}
      </div>

      {/* Mute indicator (only meaningful when a video is present) */}
      {url && (
        <button
          onClick={() => setMuted((m) => !m)}
          className="absolute right-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      )}
    </section>
  )
}
