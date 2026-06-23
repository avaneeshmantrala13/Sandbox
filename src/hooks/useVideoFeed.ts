import { useCallback, useEffect, useRef, useState } from 'react'
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore'
import { getFeedPage } from '../services/videoService'
import type { Video } from '../types'

/**
 * Paginated global feed. Fetches the first page on mount and exposes
 * `loadMore()` for infinite scroll. De-dupes by videoId so a re-render or
 * overlapping cursor never inserts a video twice.
 */
export function useVideoFeed() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [error, setError] = useState('')

  const cursorRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null)
  const seenRef = useRef<Set<string>>(new Set())
  const loadingRef = useRef(false)

  const loadMore = useCallback(async () => {
    if (loadingRef.current || !hasMore) return
    loadingRef.current = true
    setLoading(true)
    setError('')
    try {
      const page = await getFeedPage(cursorRef.current)
      cursorRef.current = page.cursor
      setHasMore(page.hasMore)
      const fresh = page.videos.filter((v) => !seenRef.current.has(v.videoId))
      fresh.forEach((v) => seenRef.current.add(v.videoId))
      if (fresh.length) setVideos((prev) => [...prev, ...fresh])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load feed.')
    } finally {
      loadingRef.current = false
      setLoading(false)
    }
  }, [hasMore])

  // Initial page.
  useEffect(() => {
    void loadMore()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { videos, loading, hasMore, error, loadMore }
}
