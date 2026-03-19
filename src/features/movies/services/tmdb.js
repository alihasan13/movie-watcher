// ─── TMDB API Service ─────────────────────────────────────────────────────────
// Single integration point with TMDB. No component imports fetch() directly.
// Swapping to a BFF proxy requires changes only in this file.
//
// Caching decision: custom TTL cache over TanStack Query / SWR.
// Rationale: zero added dependencies for prototype needs.
// Migration: if background refetch, optimistic updates, or server-sync
// are needed, TanStack Query is the correct upgrade — only this layer changes.

const API_KEY  = import.meta.env.VITE_TMDB_API_KEY || 'YOUR_TMDB_API_KEY_HERE'
const BASE_URL = 'https://api.themoviedb.org/3'

export const IMG_BASE     = 'https://image.tmdb.org/t/p'
export const POSTER_BASE  = `${IMG_BASE}/w500`
export const POSTER_SMALL = `${IMG_BASE}/w185`

// ─── Image URL helpers ────────────────────────────────────────────────────────
// Centralised so a TMDB CDN domain change requires one update, not many.
export function posterUrl(path, size = 'w500') {
  if (!path) return null
  return `${IMG_BASE}/${size}${path}`
}

export function backdropUrl(path) {
  if (!path) return null
  return `${IMG_BASE}/w1280${path}`
}

// ─── In-memory TTL cache ──────────────────────────────────────────────────────
// TTL per endpoint reflects how frequently that data changes in reality.
const cache = new Map()

const CACHE_TTL = {
  search:   2  * 60 * 1000,   // 2 min  — search results shift frequently
  details:  10 * 60 * 1000,   // 10 min — metadata rarely changes
  discover: 5  * 60 * 1000,   // 5 min  — popularity rankings update hourly
  genres:   60 * 60 * 1000,   // 1 hr   — genre list is effectively static
}

function getCached(key) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() - entry.timestamp > entry.ttl) {
    cache.delete(key)
    return null
  }
  return entry.data
}

function setCached(key, data, ttl) {
  cache.set(key, { data, timestamp: Date.now(), ttl })
}

// ─── Request deduplication ────────────────────────────────────────────────────
// If two components request the same URL simultaneously, they share one Promise.
// Critical in React 18 Strict Mode which double-invokes effects in development.
const inFlight = new Map()

async function tmdbFetch(endpoint, params = {}, ttlKey = 'discover') {
  const searchParams = new URLSearchParams({ api_key: API_KEY, ...params })
  const url          = `${BASE_URL}${endpoint}?${searchParams}`

  const cached = getCached(url)
  if (cached) return cached

  if (inFlight.has(url)) return inFlight.get(url)

  const promise = fetch(url)
    .then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.status_message || `HTTP ${res.status}`)
      }
      return res.json()
    })
    .then((data) => {
      setCached(url, data, CACHE_TTL[ttlKey])
      inFlight.delete(url)
      return data
    })
    .catch((err) => {
      inFlight.delete(url)
      throw err
    })

  inFlight.set(url, promise)
  return promise
}

// ─── Public API ───────────────────────────────────────────────────────────────
export const tmdb = {
  searchMovies: (query, page = 1) =>
    tmdbFetch('/search/movie', { query, page, include_adult: false }, 'search'),

  getMovieDetails: (id) =>
    tmdbFetch(
      `/movie/${id}`,
      { append_to_response: 'credits,videos,similar' },
      'details'
    ),

  getPopular: (page = 1) =>
    tmdbFetch('/movie/popular', { page }, 'discover'),

  getTrending: () =>
    tmdbFetch('/trending/movie/week', {}, 'discover'),

  getGenres: () =>
    tmdbFetch('/genre/movie/list', {}, 'genres'),

  discoverByGenre: (genreId, page = 1) =>
    tmdbFetch(
      '/discover/movie',
      { with_genres: genreId, page, sort_by: 'popularity.desc' },
      'discover'
    ),
}
