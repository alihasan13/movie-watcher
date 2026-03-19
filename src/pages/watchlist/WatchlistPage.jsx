import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useWatchlist } from '../../features/watchlist'
import { posterUrl } from '../../features/movies'
import { useLazyImage } from '../../hooks'
import { formatRating, formatYear } from '../../utils'
import { Button, buttonVariants } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

function EmptyWatchlist() {
  return (
    <div className="flex flex-col items-center justify-center py-32 text-center animate-fade-up" role="status">
      <div className="w-24 h-24 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/20" aria-hidden="true">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
        </svg>
      </div>
      <h2 className="font-display text-2xl font-bold text-white mb-3">Your vault is empty</h2>
      <p className="text-white/40 max-w-sm font-body text-base leading-relaxed mb-8">
        You haven't added any movies yet. Explore films and save the ones you want to watch.
      </p>
      <Link to="/search" className={buttonVariants({ variant: 'gold', size: 'lg' })}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        Discover Movies
      </Link>
    </div>
  )
}

function WatchlistItem({ movie, onRemove, index }) {
  const { imgRef, inView, loaded, setLoaded } = useLazyImage()
  const [removing, setRemoving] = useState(false)

  const handleRemove = () => {
    setRemoving(true)
    setTimeout(() => onRemove(movie.id), 300)
  }

  return (
    <article
      className="group flex gap-4 p-4 rounded-xl bg-noir-800/60 border border-white/5 hover:border-white/10 hover:bg-noir-800 transition-all duration-300 animate-fade-up"
      style={{
        animationDelay: `${index * 50}ms`,
        ...(removing ? { opacity: 0, transform: 'scale(0.95) translateX(-1rem)', transition: 'all 0.3s ease' } : {}),
      }}
      aria-label={`${movie.title} in watchlist`}
    >
      {/* Poster thumbnail */}
      <Link
        to={`/movie/${movie.id}`}
        className="flex-shrink-0 w-14 sm:w-20 aspect-[2/3] rounded-lg overflow-hidden bg-noir-700 block"
        aria-label={`View details for ${movie.title}`}
      >
        <div ref={imgRef} className="relative w-full h-full">
          {!loaded && <div className="absolute inset-0 shimmer" aria-hidden="true" />}
          {inView && movie.poster_path && (
            <img
              src={posterUrl(movie.poster_path, 'w185')}
              alt={`${movie.title} poster`}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              className={`w-full h-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
            />
          )}
          {inView && !movie.poster_path && (
            <div className="w-full h-full flex items-center justify-center text-white/20">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="2"/>
              </svg>
            </div>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <Link to={`/movie/${movie.id}`} className="hover:text-gold-400 transition-colors">
          <h3 className="font-display font-bold text-white text-base sm:text-lg leading-snug truncate">
            {movie.title}
          </h3>
        </Link>
        <div className="flex items-center gap-3 mt-1 flex-wrap">
          {movie.release_date && (
            <span className="text-white/40 text-sm">{formatYear(movie.release_date)}</span>
          )}
          {movie.vote_average > 0 && (
            <span className="inline-flex items-center gap-1 text-gold-400 text-xs">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
              </svg>
              {formatRating(movie.vote_average)}
            </span>
          )}
          {movie.genres?.[0] && (
            <span className="hidden sm:block text-white/30 text-xs">{movie.genres[0].name}</span>
          )}
        </div>
        {movie.overview && (
          <p className="text-white/35 text-xs sm:text-sm mt-2 leading-relaxed line-clamp-2 hidden sm:block font-body">
            {movie.overview}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col items-end justify-between gap-2 flex-shrink-0">
        <Link
          to={`/movie/${movie.id}`}
          className={buttonVariants({ variant: 'ghost', size: 'xs' }) + ' opacity-0 group-hover:opacity-100 transition-opacity duration-200'}
        >
          Details
        </Link>
        <Button variant="crimson" size="xs" onClick={handleRemove} aria-label={`Remove ${movie.title} from watchlist`}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
          <span className="hidden sm:inline">Remove</span>
        </Button>
      </div>
    </article>
  )
}

export default function WatchlistPage() {
  const { watchlist, removeFromWatchlist } = useWatchlist()
  const [search, setSearch] = useState('')

  const filtered = search
    ? watchlist.filter((m) => m.title?.toLowerCase().includes(search.toLowerCase()))
    : watchlist

  return (
    <main className="min-h-screen pt-24 pb-20 page-enter" aria-label="My watchlist">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">

        <div className="mb-10 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-gold-500 text-xs font-medium uppercase tracking-widest mb-2">My Collection</p>
            <h1 className="font-display text-3xl font-bold text-white">
              Watchlist
              {watchlist.length > 0 && (
                <span className="ml-3 text-lg text-white/30 font-body font-normal">
                  {watchlist.length} {watchlist.length === 1 ? 'film' : 'films'}
                </span>
              )}
            </h1>
          </div>

          {watchlist.length > 3 && (
            <div className="relative max-w-xs w-full">
              <label htmlFor="watchlist-filter" className="sr-only">Filter watchlist</label>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 z-10" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <Input
                id="watchlist-filter"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by title…"
                size="sm"
                className="pl-9"
              />
            </div>
          )}
        </div>

        {watchlist.length === 0 ? (
          <EmptyWatchlist />
        ) : filtered.length === 0 ? (
          <div className="text-center py-20" role="status">
            <p className="text-white/40 font-body">No movies match "{search}"</p>
          </div>
        ) : (
          <div className="space-y-3" role="list" aria-label="Watchlist movies">
            {filtered.map((movie, i) => (
              <WatchlistItem key={movie.id} movie={movie} index={i} onRemove={removeFromWatchlist} />
            ))}
          </div>
        )}

        {watchlist.length > 0 && (
          <div className="text-center mt-12">
            <Link to="/search" className={buttonVariants({ variant: 'ghost', size: 'md' })}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              Discover More Films
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
