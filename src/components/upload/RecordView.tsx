import { useMediaRecorder } from '../../hooks/useMediaRecorder'

/**
 * In-browser camera recording. Calls `onRecorded` with the captured blob when
 * the user accepts the clip. Falls back gracefully when unsupported (iOS Safari).
 */
export default function RecordView({
  onRecorded,
}: {
  onRecorded: (blob: Blob) => void
}) {
  const {
    status,
    error,
    supported,
    liveVideoRef,
    start,
    startRecording,
    stopRecording,
    reset,
    getBlob,
  } = useMediaRecorder()

  if (!supported) {
    return (
      <p className="max-w-xs text-center text-sm text-white/50">
        In-browser recording isn't supported on this browser. Use the “Upload”
        tab to pick a video instead.
      </p>
    )
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="relative aspect-[9/16] w-full max-w-xs overflow-hidden rounded-2xl bg-white/5">
        <video
          ref={liveVideoRef}
          playsInline
          className="h-full w-full object-cover"
        />
        {status === 'recording' && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-red-600 px-2 py-1 text-xs font-semibold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            REC
          </span>
        )}
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex gap-3">
        {status === 'idle' && (
          <button
            onClick={start}
            className="rounded-xl bg-white/10 px-6 py-3 font-medium hover:bg-white/15"
          >
            Enable camera
          </button>
        )}

        {status === 'ready' && (
          <button
            onClick={startRecording}
            className="rounded-full bg-rose-500 px-8 py-3 font-semibold hover:bg-rose-600"
          >
            Record
          </button>
        )}

        {status === 'recording' && (
          <button
            onClick={stopRecording}
            className="rounded-full bg-white px-8 py-3 font-semibold text-black"
          >
            Stop
          </button>
        )}

        {status === 'recorded' && (
          <>
            <button
              onClick={reset}
              className="rounded-xl border border-white/20 px-5 py-3 font-medium hover:bg-white/10"
            >
              Retake
            </button>
            <button
              onClick={() => {
                const blob = getBlob()
                if (blob) onRecorded(blob)
              }}
              className="rounded-xl bg-rose-500 px-6 py-3 font-semibold hover:bg-rose-600"
            >
              Use this clip
            </button>
          </>
        )}
      </div>
    </div>
  )
}
