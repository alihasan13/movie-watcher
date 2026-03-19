# 🎬 Movie Watchlist v2 — Refactored Architecture

Pattern A — Layered Architecture with Organised Components.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your TMDB API key
cp .env.example .env
# Edit .env: VITE_TMDB_API_KEY=your_key_here

# 3. Start dev server
npm run dev
```

Open **http://localhost:5173**

**Demo login:** `demo@cinevault.com` / `demo1234`

---

## Project Structure

```
src/
│
├── app/                          # App-wide composition — no business logic
│   ├── providers.jsx             # All context providers in dependency order
│   └── routes.jsx                # All route definitions + lazy loading
│
├── components/                   # Shared UI — organised by responsibility
│   ├── ui/                       # Generic, zero business logic
│   │   ├── ErrorBoundary/        # Class component error boundary
│   │   └── PageLoader/           # Full-page loading state
│   ├── layout/                   # Structural components on every page
│   │   └── Navbar/               # Navigation, auth state, watchlist badge
│   └── movie/                    # Feature-specific to movies
│       ├── MovieCard/            # Card + Skeleton + LazyPoster
│       └── WatchlistButton/      # Bookmark toggle
│
├── features/                     # Self-contained feature modules
│   ├── auth/                     # User identity
│   │   ├── context/              # 3 split contexts (user, actions, loading)
│   │   ├── components/           # ProtectedRoute
│   │   └── index.js              # Public API — import from here only
│   ├── watchlist/                # User's saved movies
│   │   ├── context/              # WatchlistContext + useWatchlist
│   │   └── index.js              # Public API
│   └── movies/                   # TMDB integration
│       ├── services/tmdb.js      # API client + TTL cache + deduplication
│       └── index.js              # Public API
│
├── hooks/                        # Generic reusable hooks — one file each
│   ├── useDebounce.js
│   ├── useFetch.js
│   ├── useInfiniteScroll.js
│   ├── useLazyImage.js
│   ├── useScrollDirection.js
│   └── index.js                  # Barrel export only
│
├── pages/                        # Route-level components — thin orchestration
│   ├── home/
│   ├── search/
│   ├── movie-details/
│   ├── watchlist/
│   ├── auth/
│   └── not-found/
│
├── styles/                       # Global styles split by concern
│   ├── index.css                 # Entry + Tailwind directives + base layer
│   ├── animations.css            # Keyframes only
│   └── components.css            # @layer components (shimmer, btn-*, etc.)
│
└── utils/                        # Pure functions — no React, no API
    ├── formatters.js             # formatYear, formatRating, formatRuntime
    └── index.js                  # Barrel export
```

---

## Key Architectural Decisions

### Context Split — Minimised Re-render Blast Radius

Auth state is split into three contexts instead of one:

| Context | Updates when | Subscribers |
|---|---|---|
| `AuthUserContext` | Login / Logout | Components that need the user object |
| `AuthActionsContext` | Never (stable callbacks) | Components that call login/logout |
| `AuthLoadingContext` | Once on mount | ProtectedRoute only |

`WatchlistContext` is fully separated from auth — same domain boundary principle.

### Watchlist Bugs Fixed

- **Impure updater**: `localStorage.setItem` moved out of `setState` and into `useEffect`
- **Fast-click race**: Pure functional updaters now chain correctly under React 18 batching
- **Stale closure**: `addToWatchlist` has empty deps — never recreated

### Barrel Exports

Every feature and component folder exposes a public API via `index.js`.
Import from the barrel, never from internal subpaths:

```js
// ✅ correct — imports from public API
import { useAuth, ProtectedRoute } from '../features/auth'
import { MovieCard, MovieCardSkeleton } from '../components/movie'

// ❌ wrong — leaks internal structure
import { useAuth } from '../features/auth/context/AuthContext'
```

### Hooks Split — One File Per Hook

Each hook has its own file for discoverability, co-located tests, and tree-shaking.
The barrel `hooks/index.js` preserves the same import syntax:

```js
import { useDebounce, useInfiniteScroll } from '../hooks'
```

### Formatters Extracted from API Layer

`formatYear`, `formatRating`, `formatRuntime` now live in `utils/formatters.js`.
Components can import formatting without pulling in the TMDB service module.

---

## Import Rules (enforced by convention, ESLint in production)

| Layer | Can import from |
|---|---|
| `pages/` | `features/`, `components/`, `hooks/`, `utils/` |
| `components/` | `features/`, `hooks/`, `utils/` |
| `features/` | Other features (via barrel only), `hooks/`, `utils/` |
| `hooks/` | Nothing app-specific |
| `utils/` | Nothing (pure functions only) |

No circular dependencies. Lower layers never import from higher layers.
