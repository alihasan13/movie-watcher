import { useEffect, useRef } from 'react'

export function useInfiniteScroll(onLoadMore, hasMore, loading) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore || loading) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onLoadMore()
      },
      { threshold: 0.1, rootMargin: '200px' }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [onLoadMore, hasMore, loading])

  return sentinelRef
}
