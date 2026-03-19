import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react'
import { useAuthUser } from '../../auth'

// Watchlist is a separate domain from auth.
// It depends on userId (from auth) but owns its own state tree.
// Splitting these two contexts prevents watchlist updates from re-rendering
// auth-dependent components and vice versa.
const WatchlistContext = createContext(null)

const WATCHLIST_KEY = (userId) => `cinevault_watchlist_${userId}`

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
    try {
      const stored = localStorage.getItem(key)
      setWatchlist(stored ? JSON.parse(stored) : [])
    } catch (_) {
      setWatchlist([])
    }
  }, [key])

  // Side effect belongs in useEffect, not inside the state updater.
  // This runs after React commits — exactly once per watchlist change.
  // Fixes the stale closure + impure updater bugs from the original code.
  useEffect(() => {
    if (!key) return
    localStorage.setItem(key, JSON.stringify(watchlist))
  }, [watchlist, key])

  // Pure updater — no side effects inside setState.
  // Functional form ensures correct `prev` even when React batches rapid clicks.
  // Example: clicking "+ Watchlist" on 3 cards fast — all 3 are added correctly.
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
