import React, { useState, useEffect, useCallback, useRef } from 'react'
import { tmdb } from '../../features/movies'
import { MovieCard, MovieCardSkeleton } from '../../components/movie'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { useDebounce, useInfiniteScroll } from '../../hooks'

const GRID = 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4'

function EmptyState({ query }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center animate-fade-up" role="status">
      <div className="w-20 h-20 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-5">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/20" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
      </div>
      <h3 className="font-display text-xl font-bold text-white mb-2">No results found</h3>
      <p className="text-white/40 text-sm max-w-sm font-body">
        {query ? `We couldn't find any movies matching "${query}". Try a different title or spelling.` : 'Start typing to search for movies.'}
      </p>
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-24 text-center animate-fade-up" role="alert">
      <div className="w-20 h-20 rounded-2xl bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center mb-5">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="text-crimson-400" aria-hidden="true">
          <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
        </svg>
      </div>
      <h3 className="font-display text-xl font-bold text-white mb-2">Something went wrong</h3>
      <p className="text-white/40 text-sm max-w-sm font-body mb-6">{message}</p>
      <Button variant="gold" size="md" onClick={onRetry}>Try Again</Button>
    </div>
  )
}

export default function SearchPage() {
  const [query,       setQuery]       = useState('')
  const [movies,      setMovies]      = useState([])
  const [page,        setPage]        = useState(1)
  const [totalPages,  setTotalPages]  = useState(0)
  const [loading,     setLoading]     = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error,       setError]       = useState(null)
  const [mode,        setMode]        = useState('popular')

  const debouncedQuery = useDebounce(query, 420)
  const inputRef       = useRef(null)

  useEffect(() => {
    setMovies([]); setPage(1); setError(null); setTotalPages(0)
    setMode(debouncedQuery.trim() ? 'search' : 'popular')
  }, [debouncedQuery])

  useEffect(() => {
    if (mode === 'search' && !debouncedQuery.trim()) return
    let cancelled  = false
    const firstPage = page === 1
    async function fetch() {
      firstPage ? setLoading(true) : setLoadingMore(true)
      setError(null)
      try {
        const data = mode === 'search'
          ? await tmdb.searchMovies(debouncedQuery.trim(), page)
          : await tmdb.getPopular(page)
        if (!cancelled) {
          setMovies((prev) => firstPage ? (data.results || []) : [...prev, ...(data.results || [])])
          setTotalPages(data.total_pages || 0)
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load movies')
      } finally {
        if (!cancelled) { setLoading(false); setLoadingMore(false) }
      }
    }
    fetch()
    return () => { cancelled = true }
  }, [debouncedQuery, page, mode])

  const loadMore    = useCallback(() => { if (!loadingMore && page < totalPages) setPage((p) => p + 1) }, [loadingMore, page, totalPages])
  const hasMore     = page < totalPages
  const sentinelRef = useInfiniteScroll(loadMore, hasMore, loadingMore)

  const clearSearch = () => { setQuery(''); inputRef.current?.focus() }
  const handleRetry = () => { setError(null); setPage(1); setMovies([]) }

  return (
    <main className="min-h-screen pt-24 pb-20 page-enter" aria-label="Movie search">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-10">
          <p className="text-gold-500 text-xs font-medium uppercase tracking-widest mb-2">Discover</p>
          <h1 className="font-display text-3xl font-bold text-white mb-4">
            {mode === 'search' ? 'Search Results' : 'Popular Films'}
          </h1>

          <div className="relative max-w-xl">
            <label htmlFor="movie-search" className="sr-only">Search for movies</label>
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            </div>
            <Input
              ref={inputRef}
              id="movie-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, e.g. Inception…"
              size="lg"
              className="pl-12 pr-12"
              autoFocus
              aria-label="Search for movies"
              aria-describedby="search-hint"
            />
            {query && (
              <button onClick={clearSearch}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full flex items-center justify-center text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Clear search">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            )}
            <span id="search-hint" className="sr-only">Results update automatically as you type</span>
          </div>

          {!loading && movies.length > 0 && (
            <p className="text-white/30 text-sm mt-3 font-body" aria-live="polite">
              {mode === 'search' ? `Found results for "${debouncedQuery}"` : 'Showing popular movies'}
            </p>
          )}
        </div>

        {loading && (
          <div className={GRID} aria-label="Loading movies" aria-busy="true">
            {Array.from({ length: 12 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        )}

        {!loading && (
          <div className={GRID} aria-label={mode === 'search' ? `Search results for ${debouncedQuery}` : 'Popular movies'}>
            {error    ? <ErrorState message={error} onRetry={handleRetry} />
            : movies.length === 0 ? <EmptyState query={mode === 'search' ? debouncedQuery : ''} />
            : movies.map((movie, i) => <MovieCard key={`${movie.id}-${i}`} movie={movie} index={i} />)
            }
          </div>
        )}

        {loadingMore && (
          <div className={`${GRID} mt-4`} aria-busy="true" aria-label="Loading more movies">
            {Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={i} />)}
          </div>
        )}

        {!loading && !error && hasMore && <div ref={sentinelRef} className="h-4 mt-8" aria-hidden="true" />}

        {!loading && !hasMore && movies.length > 0 && (
          <div className="text-center mt-12 text-white/20 text-sm font-body">
            <span className="inline-block w-8 h-px bg-white/10 align-middle mr-3" />End of results<span className="inline-block w-8 h-px bg-white/10 align-middle ml-3" />
          </div>
        )}
      </div>
    </main>
  )
}
