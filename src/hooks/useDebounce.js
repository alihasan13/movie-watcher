import { useState, useEffect } from 'react'


export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    // Cleanup clears the timer if value changes before delay fires
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
