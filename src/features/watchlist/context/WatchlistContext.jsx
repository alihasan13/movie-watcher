import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'
import { useAuthUser } from '../../auth'

const WatchlistContext = createContext(null)

const WATCHLIST_KEY = (userId) => `cinevault_watchlist_${userId}`


function parseWatchlist(raw) {
  try {
    if (!raw) return []

    const parsed = JSON.parse(raw)

    // Guard 1 — must be an array
    if (!Array.isArray(parsed)) {
      console.warn('[WatchlistContext] localStorage value is not an array — resetting')
      return null // signals caller to clear storage
    }

    // Guard 2 — each item must have minimum required shape
    const valid = parsed.filter((item) => {
      if (!item || typeof item !== 'object') return false
      if (typeof item.id !== 'number')      return false
      if (typeof item.title !== 'string')   return false
      return true
    })

    if (valid.length !== parsed.length) {
      console.warn(
        `[WatchlistContext] filtered ${parsed.length - valid.length} malformed item(s) from watchlist`
      )
    }

    return valid
  } catch (_) {
    // JSON.parse threw — raw value is not valid JSON at all
    console.warn('[WatchlistContext] localStorage value is not valid JSON — resetting')
    return null // signals caller to clear storage
  }
}

export function WatchlistProvider({ children }) {
  const user = useAuthUser()
  const key  = user ? WATCHLIST_KEY(user.id) : null

  const [watchlist, setWatchlist] = useState([])

  // Rehydrate from localStorage when user changes (login / logout / user switch)
  useEffect(() => {
    if (!key) {
      setWatchlist([])
      return
    }

    const raw    = localStorage.getItem(key)
    const result = parseWatchlist(raw)

    if (result === null) {
      // Corrupt data — clear storage and start fresh rather than crashing
      localStorage.removeItem(key)
      setWatchlist([])
    } else {
      setWatchlist(result)
    }
  }, [key])

  
  useEffect(() => {
    if (!key) return
    try {
      localStorage.setItem(key, JSON.stringify(watchlist))
    } catch (err) {
      
      if (err.name === 'QuotaExceededError') {
        console.warn('[WatchlistContext] localStorage quota exceeded — watchlist will not persist')
      }
    }
  }, [watchlist, key])

  // Pure updaters — no side effects inside setState.
  // Functional form ensures correct `prev` even under React 18 batching.
  const addToWatchlist = useCallback((movie) => {
    setWatchlist((prev) => {
      if (prev.some((m) => m.id === movie.id)) return prev
      return [movie, ...prev]
    })
  }, [])

  const removeFromWatchlist = useCallback((movieId) => {
    setWatchlist((prev) => prev.filter((m) => m.id !== movieId))
  }, [])

  const isInWatchlist = useCallback(
    (movieId) => watchlist.some((m) => m.id === movieId),
    [watchlist]
  )

  return (
    <WatchlistContext.Provider
      value={{ watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist }}
    >
      {children}
    </WatchlistContext.Provider>
  )
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext)
  if (!ctx) throw new Error('useWatchlist must be used within WatchlistProvider')
  return ctx
}