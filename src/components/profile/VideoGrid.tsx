import type { Video } from '../../types'
import { useLocalVideoUrl } from '../../hooks/useLocalVideoUrl'

function GridCell({
  video,
  canDelete,
  onDelete,
}: {
  video: Video
  canDelete: boolean
  onDelete: (video: Video) => void
}) {
  const { url, missing } = useLocalVideoUrl(video.videoId)

  return (
    <div className="group relative aspect-[9/16] bg-white/5">
      {url ? (
        <video
          src={url}
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center p-2 text-center text-[10px] text-white/30">
          {missing ? 'Not on this device' : '…'}
        </div>
      )}
      {video.caption && (
        <span className="absolute bottom-1 left-1 right-1 truncate text-[10px] text-white/80">
          {video.caption}
        </span>
      )}
      {canDelete && (
        <button
          onClick={() => onDelete(video)}
          className="absolute right-1 top-1 rounded-full bg-black/60 px-2 py-0.5 text-xs opacity-0 transition group-hover:opacity-100"
          aria-label="Delete video"
        >
          🗑
        </button>
      )}
    </div>
  )
}

/** Grid of a user's videos; shows a delete control when `canDelete` is true. */
export default function VideoGrid({
  videos,
  canDelete,
  onDelete,
}: {
  videos: Video[]
  canDelete: boolean
  onDelete: (video: Video) => void
}) {
  if (videos.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-white/40">No videos yet.</p>
    )
  }

  return (
    <div className="grid grid-cols-3 gap-1">
      {videos.map((v) => (
        <GridCell
          key={v.videoId}
          video={v}
          canDelete={canDelete}
          onDelete={onDelete}
        />
      ))}
    </div>
  )
}
