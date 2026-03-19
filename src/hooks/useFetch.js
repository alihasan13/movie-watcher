import { useState, useEffect, useRef } from 'react'


export function useFetch(asyncFn, deps = [], enabled = true) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const abortRef = useRef(null)

  useEffect(() => {
    if (!enabled) return

    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setError(null)

    let cancelled = false

    asyncFn()
      .then((result) => {
        if (!cancelled) {
          setData(result)
          setLoading(false)
        }
      })
      .catch((err) => {
        // AbortError is intentional — do not surface to UI
        if (!cancelled && err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong')
          setLoading(false)
        }
      })

    return () => {
      cancelled = true
      controller.abort()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, loading, error }
}
