import React, { useState } from 'react'
import { clsx } from 'clsx'
import { useAuthUser } from '../../../features/auth'
import { useWatchlist } from '../../../features/watchlist'


export function WatchlistButton({ movie, compact = false }) {
  const user   = useAuthUser()
  const { addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist()
  const inList = isInWatchlist(movie.id)
  const [animating, setAnimating] = useState(false)

  const toggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) return
    setAnimating(true)
    setTimeout(() => setAnimating(false), 400)
    inList ? removeFromWatchlist(movie.id) : addToWatchlist(movie)
  }

  if (!user) return null

  return (
    <button
      onClick={toggle}
      aria-label={inList ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
      aria-pressed={inList}
      className={clsx(
        // Base
        'flex items-center justify-center gap-1.5 rounded-lg transition-all duration-200 active:scale-95',
        // Size
        compact ? 'w-8 h-8' : 'w-full py-2 text-sm font-medium',
        // Scale animation on click
        animating && 'scale-110',
        // State variants
        inList
          ? 'bg-gold-500/20 border border-gold-500/40 text-gold-400 hover:bg-crimson-500/20 hover:border-crimson-500/30 hover:text-crimson-400'
          : 'bg-white/10 border border-white/15 text-white/80 hover:bg-gold-500/15 hover:border-gold-500/30 hover:text-gold-400'
      )}
    >
      <svg
        width={compact ? 14 : 16}
        height={compact ? 14 : 16}
        viewBox="0 0 24 24"
        fill={inList ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
      {!compact && <span>{inList ? 'Saved' : '+ Watchlist'}</span>}
    </button>
  )
}
