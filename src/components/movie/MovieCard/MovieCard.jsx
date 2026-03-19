import React from 'react'
import { Link } from 'react-router-dom'
import { posterUrl } from '../../../features/movies'
import { formatYear, formatRating } from '../../../utils'
import { buttonVariants } from '../../ui/Button'
import { LazyPoster } from './LazyPoster'
import { WatchlistButton } from '../WatchlistButton'

export default React.memo(function MovieCard({ movie, index = 0 }) {
  if (!movie) return null

  const src          = posterUrl(movie.poster_path, 'w342')
  const staggerDelay = `${(index % 6) * 60}ms`

  return (
    <article
      className="group relative overflow-hidden rounded-xl bg-noir-800 transition-all duration-300 animate-fade-up hover:-translate-y-1"
      style={{
        animationDelay: staggerDelay,
        // box-shadow on hover via inline style — Tailwind arbitrary shadows are verbose
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow =
          '0 20px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(245,200,66,0.15)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {/* Poster */}
      <Link to={`/movie/${movie.id}`} aria-label={`View details for ${movie.title}`}>
        <LazyPoster
          src={src}
          alt={`${movie.title} movie poster`}
          className="aspect-[2/3] w-full"
        />

        {/* Hover overlay — group-hover reveals gradient */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: 'linear-gradient(to top, rgba(8,8,8,0.95) 0%, rgba(8,8,8,0.4) 50%, transparent 100%)',
          }}
          aria-hidden="true"
        />
      </Link>

      {/* Rating badge — inline classes, no global CSS needed */}
      {movie.vote_average > 0 && (
        <div
          className="absolute top-2 right-2 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gold-500/15 text-gold-400 text-xs font-medium"
          aria-label={`Rating: ${formatRating(movie.vote_average)} out of 10`}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          {formatRating(movie.vote_average)}
        </div>
      )}

      {/* Actions — group-hover slides up from bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-3 z-10 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
        <div className="flex gap-2">
          <Link
            to={`/movie/${movie.id}`}
            className={buttonVariants({ variant: 'ghost', size: 'xs' }) + ' flex-1 text-center'}
          >
            Details
          </Link>
          <WatchlistButton movie={movie} compact />
        </div>
      </div>

      {/* Title + year */}
      <div className="p-3">
        <Link to={`/movie/${movie.id}`} className="group/title">
          <h3 className="font-display text-sm font-bold text-white leading-snug line-clamp-2 group-hover/title:text-gold-400 transition-colors">
            {movie.title}
          </h3>
        </Link>
        <p className="text-white/40 text-xs mt-0.5 font-body">
          {formatYear(movie.release_date)}
        </p>
      </div>
    </article>
  )
})
