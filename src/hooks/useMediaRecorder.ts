import { useCallback, useEffect, useRef, useState } from 'react'

export type RecorderStatus =
  | 'idle'
  | 'requesting'
  | 'ready'
  | 'recording'
  | 'recorded'
  | 'error'

/** Pick a mime type the browser can actually record. */
function pickMimeType(): string {
  const candidates = [
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ]
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c))
      return c
  }
  return ''
}

/**
 * Camera + MediaRecorder state machine for in-browser recording.
 * Manages the live stream, recorded blob, and cleanup (tracks + object URLs).
 */
export function useMediaRecorder() {
  const [status, setStatus] = useState<RecorderStatus>('idle')
  const [error, setError] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const streamRef = useRef<MediaStream | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<BlobPart[]>([])
  const blobRef = useRef<Blob | null>(null)
  const mimeRef = useRef<string>('')
  const liveVideoRef = useRef<HTMLVideoElement | null>(null)

  const supported =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined'

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
  }, [])

  const start = useCallback(async () => {
    setError('')
    setStatus('requesting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: true,
      })
      streamRef.current = stream
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = stream
        liveVideoRef.current.muted = true
        await liveVideoRef.current.play().catch(() => {})
      }
      setStatus('ready')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not access the camera.',
      )
      setStatus('error')
    }
  }, [])

  const startRecording = useCallback(() => {
    const stream = streamRef.current
    if (!stream) return
    const mimeType = pickMimeType()
    mimeRef.current = mimeType
    chunksRef.current = []
    const rec = new MediaRecorder(
      stream,
      mimeType ? { mimeType } : undefined,
    )
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    rec.onstop = () => {
      const type = mimeRef.current || 'video/webm'
      const blob = new Blob(chunksRef.current, { type })
      blobRef.current = blob
      const url = URL.createObjectURL(blob)
      setPreviewUrl(url)
      // Show recorded clip in the same element, now unmuted with controls.
      if (liveVideoRef.current) {
        liveVideoRef.current.srcObject = null
        liveVideoRef.current.src = url
        liveVideoRef.current.muted = false
        liveVideoRef.current.controls = true
      }
      stopStream()
      setStatus('recorded')
    }
    recorderRef.current = rec
    rec.start()
    setStatus('recording')
  }, [stopStream])

  const stopRecording = useCallback(() => {
    recorderRef.current?.stop()
  }, [])

  const reset = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)
    blobRef.current = null
    chunksRef.current = []
    stopStream()
    setStatus('idle')
    setError('')
  }, [previewUrl, stopStream])

  const getBlob = useCallback(() => blobRef.current, [])

  // Cleanup on unmount: stop the camera and revoke any object URL.
  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  return {
    status,
    error,
    supported,
    previewUrl,
    liveVideoRef,
    start,
    startRecording,
    stopRecording,
    reset,
    getBlob,
  }
}
