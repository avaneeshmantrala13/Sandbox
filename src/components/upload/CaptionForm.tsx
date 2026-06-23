import { useEffect, useMemo, useState } from 'react'

/**
 * Previews the chosen/recorded clip and collects a caption before publishing.
 * `progress` (0..1) drives the upload bar; null means not yet uploading.
 */
export default function CaptionForm({
  blob,
  progress,
  busy,
  onPublish,
  onDiscard,
}: {
  blob: Blob
  progress: number | null
  busy: boolean
  onPublish: (caption: string) => void
  onDiscard: () => void
}) {
  const [caption, setCaption] = useState('')
  // Derive the preview URL from the blob; revoke it on change/unmount.
  const url = useMemo(() => URL.createObjectURL(blob), [blob])
  useEffect(() => () => URL.revokeObjectURL(url), [url])

  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-4">
      <video
        src={url}
        controls
        playsInline
        className="aspect-[9/16] w-full rounded-2xl bg-black object-contain"
      />

      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Add a caption…"
        maxLength={150}
        rows={2}
        className="w-full resize-none rounded-xl bg-white/10 px-4 py-3 text-white placeholder-white/40 outline-none focus:bg-white/15"
      />

      {progress !== null && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-rose-500 transition-all"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        </div>
      )}

      <div className="flex w-full gap-3">
        <button
          onClick={onDiscard}
          disabled={busy}
          className="flex-1 rounded-xl border border-white/20 py-3 font-medium hover:bg-white/10 disabled:opacity-50"
        >
          Discard
        </button>
        <button
          onClick={() => onPublish(caption.trim())}
          disabled={busy}
          className="flex-1 rounded-xl bg-rose-500 py-3 font-semibold hover:bg-rose-600 disabled:opacity-50"
        >
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </div>
  )
}
