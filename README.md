# Movie watchlist

Movie discovery and watchlist app built with React 18, Vite, and Tailwind CSS.

---

## Setup

```bash
# 1. Install
npm install

# 2. Add your TMDB API key (free at themoviedb.org/settings/api)
cp .env.example .env
# Edit .env → VITE_TMDB_API_KEY=your_key_here

# 3. Run
npm run dev
```

Open **http://localhost:5173**

**Demo login:** `demo@cinevault.com` / `demo1234`

---

## Stack

| | |
|---|---|
| UI | React 18 |
| Build | Vite 5 |
| Styling | Tailwind CSS 3 + CVA |
| Routing | React Router 6 |
| Data | TMDB API (public, free) |

---

## Structure

```
src/
├── app/                  # providers.jsx, routes.jsx
├── components/
│   ├── ui/               # Button, Input, ErrorBoundary, PageLoader
│   ├── layout/           # Navbar
│   └── movie/            # MovieCard, MovieCardSkeleton, WatchlistButton
├── features/
│   ├── auth/             # context (3 split), ProtectedRoute
│   ├── watchlist/        # context, useWatchlist
│   └── movies/           # TMDB service + cache
├── hooks/                # useDebounce, useFetch, useInfiniteScroll,
│                         # useLazyImage, useScrollDirection
├── pages/                # home, search, movie-details, watchlist, auth, not-found
├── styles/               # index.css (Tailwind + base layer only)
├── utils/                # formatters.js, constants.js
└── App.jsx
```

---

## Routes

| Route | Access |
|---|---|
| `/` | Home — trending + popular |
| `/search` | Search with infinite scroll |
| `/movie/:id` | Movie details |
| `/watchlist` | Saved films — auth required |
| `/auth` | Login / signup |

---

## Key Decisions

**Caching** — custom in-memory TTL cache in `features/movies/services/tmdb.js`. No TanStack Query dependency. TTLs: search 2m, details 10m, genres 1h.

**Auth** — mock localStorage session. Context split into three (`AuthUserContext`, `AuthActionsContext`, `AuthLoadingContext`) to minimise re-renders. Replace with Supabase Auth in production — only `features/auth/context/AuthContext.jsx` changes.

**Watchlist** — persisted to `localStorage` per user key. Pure state updaters + `useEffect` for storage sync. Shape-validated on rehydration to handle corrupt data.

**Performance** — `IntersectionObserver` for infinite scroll (200px rootMargin) and lazy images (300px rootMargin). `React.memo` on `MovieCard`. `React.lazy` code splitting on all pages.

**Styling** — all keyframes and plugin utilities in `tailwind.config.js`. Button and Input variants via CVA. No global CSS classes except `shimmer`, `spinner`, `page-enter`, `nav-link`, `grain-overlay`.