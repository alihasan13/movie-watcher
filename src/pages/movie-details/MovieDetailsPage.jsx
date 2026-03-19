import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { tmdb, posterUrl, backdropUrl } from '../../features/movies'
import { formatYear, formatRating, formatRuntime } from '../../utils'
import { WatchlistButton, MovieCard, MovieCardSkeleton } from '../../components/movie'
import { Button, buttonVariants } from '../../components/ui/Button'

function BackIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
}

function DetailSkeleton() {
  return (
    <div className="animate-pulse" aria-label="Loading movie details" aria-busy="true">
      <div className="h-[65vh] shimmer" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-40 relative">
        <div className="flex gap-8">
          <div className="w-48 sm:w-64 aspect-[2/3] shimmer rounded-xl flex-shrink-0" />
          <div className="flex-1 pt-8 space-y-4">
            <div className="h-10 shimmer rounded w-2/3" />
            <div className="h-5 shimmer rounded w-1/3" />
            <div className="flex gap-2 mt-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-7 w-20 shimmer rounded-full" />)}
            </div>
            <div className="space-y-2 mt-6">
              <div className="h-4 shimmer rounded w-full" />
              <div className="h-4 shimmer rounded w-5/6" />
              <div className="h-4 shimmer rounded w-4/6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function DetailError({ message }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-5 px-4 text-center" role="alert">
      <div className="w-20 h-20 rounded-2xl bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-crimson-400" aria-hidden="true">
          <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
      </div>
      <h2 className="font-display text-2xl font-bold text-white">Failed to Load Movie</h2>
      <p className="text-white/40 max-w-sm">{message}</p>
      <Link to="/search" className={buttonVariants({ variant: 'gold', size: 'md' }) + ' mt-2'}>
        ← Back to Search
      </Link>
    </div>
  )
}

export default function MovieDetailsPage() {
  const { id }     = useParams()
  const navigate   = useNavigate()
  const [movie,         setMovie]        = useState(null)
  const [loading,       setLoading]      = useState(true)
  const [error,         setError]        = useState(null)
  const [posterLoaded,  setPosterLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    setMovie(null)
    setLoading(true)
    setError(null)
    setPosterLoaded(false)
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' })

    tmdb.getMovieDetails(id)
      .then((data) => { if (!cancelled) { setMovie(data); setLoading(false) } })
      .catch((err)  => { if (!cancelled) { setError(err.message); setLoading(false) } })

    return () => { cancelled = true }
  }, [id])

  if (loading) return <div className="pt-16"><DetailSkeleton /></div>
  if (error)   return <div className="pt-16"><DetailError message={error} /></div>
  if (!movie)  return null

  const poster   = posterUrl(movie.poster_path, 'w500')
  const backdrop = backdropUrl(movie.backdrop_path)
  const runtime  = formatRuntime(movie.runtime)
  const trailer  = movie.videos?.results?.find((v) => v.type === 'Trailer' && v.site === 'YouTube')
  const similar  = movie.similar?.results?.slice(0, 6) || []
  const director = movie.credits?.crew?.find((c) => c.job === 'Director')
  const cast     = movie.credits?.cast?.slice(0, 6) || []

  return (
    <main className="page-enter" aria-label={`${movie.title} movie details`}>
      {/* Backdrop */}
      <div className="relative h-[60vh] min-h-[400px] overflow-hidden">
        {backdrop && (
          <img src={backdrop} alt="" aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0.35 }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-noir-950 via-noir-950/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-noir-950 via-transparent to-noir-950/30" />
        <div className="absolute top-20 left-4 sm:left-6 z-10">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)} aria-label="Go back">
            <BackIcon /> Back
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 -mt-48 relative z-10">
        <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">

          {/* Poster */}
          <div className="w-36 sm:w-52 md:w-64 flex-shrink-0 mx-auto sm:mx-0">
            <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-noir-800">
              {!posterLoaded && <div className="absolute inset-0 shimmer" aria-hidden="true" />}
              {poster ? (
                <img src={poster} alt={`${movie.title} poster`}
                  className={`w-full h-full object-cover transition-opacity duration-500 ${posterLoaded ? 'opacity-100' : 'opacity-0'}`}
                  onLoad={() => setPosterLoaded(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-white/20 bg-noir-700">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="2"/>
                    <line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/>
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Details */}
          <div className="flex-1 pb-2">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight mb-2">
              {movie.title}
            </h1>
            {movie.tagline && (
              <p className="text-white/40 italic font-body text-base mb-4">"{movie.tagline}"</p>
            )}

            {/* Meta row — rating badge inline, no global CSS class */}
            <div className="flex flex-wrap items-center gap-3 mb-5 text-sm">
              {movie.vote_average > 0 && (
                <span
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-md bg-gold-500/15 text-gold-400 text-sm font-medium"
                  aria-label={`Rating: ${formatRating(movie.vote_average)} out of 10`}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  {formatRating(movie.vote_average)}
                  <span className="text-white/30 text-xs ml-1">/ 10</span>
                </span>
              )}
              {movie.release_date && (
                <span className="text-white/50">
                  <time dateTime={movie.release_date}>{formatYear(movie.release_date)}</time>
                </span>
              )}
              {runtime && <span className="text-white/50">{runtime}</span>}
              {movie.vote_count > 0 && (
                <span className="text-white/30 text-xs">{movie.vote_count.toLocaleString()} votes</span>
              )}
            </div>

            {/* Genres — inline pill classes, no global CSS */}
            {movie.genres?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6" aria-label="Genres">
                {movie.genres.map((g) => (
                  <span
                    key={g.id}
                    className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-white/5 text-white/70 border border-white/10"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3 mb-8">
              <WatchlistButton movie={movie} />
              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ variant: 'ghost', size: 'md' })}
                  aria-label={`Watch ${movie.title} trailer on YouTube`}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                  Watch Trailer
                </a>
              )}
            </div>

            {/* Synopsis */}
            {movie.overview && (
              <div className="mb-8">
                <h2 className="text-xs text-white/40 uppercase tracking-widest font-medium mb-3">Synopsis</h2>
                <p className="text-white/75 leading-relaxed font-body text-base">{movie.overview}</p>
              </div>
            )}

            {/* Director + Cast */}
            <div className="grid sm:grid-cols-2 gap-6 mb-8">
              {director && (
                <div>
                  <h2 className="text-xs text-white/40 uppercase tracking-widest font-medium mb-2">Director</h2>
                  <p className="text-white/80 font-medium">{director.name}</p>
                </div>
              )}
              {cast.length > 0 && (
                <div>
                  <h2 className="text-xs text-white/40 uppercase tracking-widest font-medium mb-2">Cast</h2>
                  <p className="text-white/70 leading-relaxed text-sm">{cast.map((c) => c.name).join(' · ')}</p>
                </div>
              )}
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {movie.release_date && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/30 text-xs mb-1">Release Date</p>
                  <p className="text-white/80 text-sm font-medium">
                    {new Date(movie.release_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              )}
              {movie.status && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/30 text-xs mb-1">Status</p>
                  <p className="text-white/80 text-sm font-medium">{movie.status}</p>
                </div>
              )}
              {movie.original_language && (
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-white/30 text-xs mb-1">Language</p>
                  <p className="text-white/80 text-sm font-medium uppercase">{movie.original_language}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Similar films */}
        {similar.length > 0 && (
          <section className="mt-16 pb-20" aria-label="Similar movies">
            <div className="mb-6">
              <p className="text-gold-500 text-xs font-medium uppercase tracking-widest mb-1">You May Also Like</p>
              <h2 className="font-display text-3xl font-bold text-white">Similar Films</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {similar.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
