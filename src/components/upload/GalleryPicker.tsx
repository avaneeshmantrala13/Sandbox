import { useRef } from 'react'
import { MAX_VIDEO_BYTES } from '../../services/videoService'

/** Pick a video file from the device. On mobile, `capture` opens the camera. */
export default function GalleryPicker({
  onPicked,
}: {
  onPicked: (blob: Blob) => void
}) {
  const inputRef = useRef<HTMLInputElement | null>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > MAX_VIDEO_BYTES) {
      alert('That video is too large (max 100MB).')
      e.target.value = ''
      return
    }
    onPicked(file)
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleChange}
      />
      <button
        onClick={() => inputRef.current?.click()}
        className="rounded-xl bg-white/10 px-6 py-4 font-medium hover:bg-white/15"
      >
        Choose a video from your device
      </button>
      <p className="text-xs text-white/40">MP4, WebM or MOV · up to 100MB</p>
    </div>
  )
}
