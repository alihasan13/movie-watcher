import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { tmdb } from '../../features/movies'
import { MovieCard, MovieCardSkeleton } from '../../components/movie'
import { buttonVariants } from '../../components/ui/Button'

function ArrowRight() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
}

function HeroBackdrop({ movies }) {
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (!movies.length) return
    const t = setInterval(() => setIdx((i) => (i + 1) % movies.length), 5000)
    return () => clearInterval(t)
  }, [movies.length])

  const movie = movies[idx]
  if (!movie) return null
  const bg = movie.backdrop_path ? `https://image.tmdb.org/t/p/w1280${movie.backdrop_path}` : null

  return (
    <div className="relative h-[75vh] min-h-[480px] overflow-hidden" aria-hidden="true">
      {bg && (
        <img src={bg} alt="" aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover scale-105 transition-all duration-1000"
          style={{ opacity: 0.55 }}
        />
      )}
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.65) 45%, rgba(8,8,8,0.15) 100%)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(8,8,8,1) 0%, rgba(8,8,8,0.3) 25%, transparent 60%)' }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(8,8,8,0.4) 0%, transparent 20%)' }} />

      <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 flex items-center">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gold-500/10 border border-gold-500/20 text-gold-400 text-xs font-medium mb-5 animate-fade-up">
            <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
            Trending This Week
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.1] mb-4 animate-fade-up" style={{ animationDelay: '50ms' }}>
            Your Cinema,<br /><span className="text-gold-400">Curated.</span>
          </h1>
          <p className="text-white/50 text-lg font-body font-light leading-relaxed mb-8 animate-fade-up" style={{ animationDelay: '100ms' }}>
            Explore films, track what you want to watch, and curate your own personal vault of cinematic memories.
          </p>
          <div className="flex flex-wrap gap-3 animate-fade-up" style={{ animationDelay: '150ms' }}>
            <Link to="/search" className={buttonVariants({ variant: 'gold', size: 'lg' })}>
              Explore Movies <ArrowRight />
            </Link>
            <Link to="/auth" className={buttonVariants({ variant: 'ghost', size: 'lg' })}>
              Sign In Free
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1.5">
        {movies.slice(0, 5).map((_, i) => (
          <button key={i} onClick={() => setIdx(i)} aria-label={`Show slide ${i + 1}`}
            className={`rounded-full transition-all duration-300 ${i === idx % 5 ? 'w-5 h-1.5 bg-gold-500' : 'w-1.5 h-1.5 bg-white/30 hover:bg-white/50'}`} />
        ))}
      </div>
    </div>
  )
}

function MovieSection({ label, title, movies, loading }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16" aria-label={title}>
      <div className="flex items-end justify-between mb-8">
        <div>
          <p className="text-gold-500 text-xs font-medium uppercase tracking-widest mb-1">{label}</p>
          <h2 className="font-display text-3xl font-bold text-white">{title}</h2>
        </div>
        <Link to="/search" className={buttonVariants({ variant: 'ghost', size: 'sm' }) + ' hidden sm:inline-flex'}>
          View All <ArrowRight />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={i} />)
          : movies.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)
        }
      </div>
    </section>
  )
}

export default function HomePage() {
  const [trending, setTrending] = useState([])
  const [popular,  setPopular]  = useState([])
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    Promise.allSettled([tmdb.getTrending(), tmdb.getPopular()])
      .then(([t, p]) => {
        if (t.status === 'fulfilled') setTrending(t.value.results || [])
        if (p.status === 'fulfilled') setPopular(p.value.results  || [])
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="page-enter">
      {loading
        ? <div className="h-[75vh] min-h-[480px] bg-noir-900 animate-pulse" aria-label="Loading hero" />
        : <HeroBackdrop movies={trending.slice(0, 5)} />
      }

      <MovieSection label="This Week"   title="Trending Now"   movies={trending.slice(0, 6)} loading={loading} />
      <MovieSection label="Most Watched" title="Popular Films" movies={popular.slice(0, 6)}  loading={loading} />

      <section className="border-t border-white/5 bg-gradient-to-b from-noir-900/40 to-noir-950">
        <div className="max-w-3xl mx-auto px-4 py-20 text-center">
          <div className="inline-block px-4 py-2 rounded-full bg-gold-500/8 border border-gold-500/15 text-gold-500 text-xs font-medium uppercase tracking-widest mb-6">
            Your Personal Collection
          </div>
          <h2 className="font-display text-4xl font-bold text-white mb-4">Build Your Watchlist</h2>
          <p className="text-white/40 text-lg font-body font-light mb-8">
            Sign in to save movies, track what you've seen, and never lose a film recommendation again.
          </p>
          <Link to="/auth" className={buttonVariants({ variant: 'gold', size: 'lg' })}>
            Get Started Free <ArrowRight />
          </Link>
        </div>
      </section>
    </div>
  )
}
