import { useCallback, useEffect, useRef } from 'react'

/**
 * Plays the video that is mostly in view and pauses (and rewinds) the others,
 * using a single IntersectionObserver. Attach the returned `register` as a ref
 * callback on each <video> element.
 */
export function useAutoplayObserver(threshold = 0.6) {
  const observerRef = useRef<IntersectionObserver | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const video = entry.target as HTMLVideoElement
          if (entry.isIntersecting && entry.intersectionRatio >= threshold) {
            // play() may reject (autoplay policy / not ready) — ignore.
            void video.play().catch(() => {})
          } else {
            video.pause()
            video.currentTime = 0
          }
        }
      },
      { threshold: [0, threshold, 1] },
    )
    observerRef.current = observer
    return () => observer.disconnect()
  }, [threshold])

  const register = useCallback((el: HTMLVideoElement | null) => {
    const observer = observerRef.current
    if (!observer || !el) return
    observer.observe(el)
  }, [])

  return register
}
