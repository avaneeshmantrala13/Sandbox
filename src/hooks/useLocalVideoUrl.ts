import { useEffect, useState } from 'react'
import { getBlob } from '../lib/blobStore'

type State = { url: string | null; missing: boolean }

/**
 * Resolve a video's bytes from local IndexedDB into a playable object URL.
 * `missing` is true when the blob isn't on this device (e.g. it was posted in
 * another browser) — the caller shows a placeholder in that case.
 */
export function useLocalVideoUrl(videoId: string): State {
  const [state, setState] = useState<State>({ url: null, missing: false })

  useEffect(() => {
    let active = true
    let objectUrl: string | null = null

    getBlob(videoId)
      .then((blob) => {
        if (!active) return
        if (blob) {
          objectUrl = URL.createObjectURL(blob)
          setState({ url: objectUrl, missing: false })
        } else {
          setState({ url: null, missing: true })
        }
      })
      .catch(() => {
        if (active) setState({ url: null, missing: true })
      })

    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [videoId])

  return state
}
