import React, { Suspense, lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ProtectedRoute } from '../features/auth'
import { ErrorBoundary, PageLoader } from '../components/ui'

// Code splitting — each page is a separate JS chunk fetched on first visit.
// Initial bundle only includes the app shell.
const HomePage         = lazy(() => import('../pages/home/HomePage'))
const SearchPage       = lazy(() => import('../pages/search/SearchPage'))
const MovieDetailsPage = lazy(() => import('../pages/movie-details/MovieDetailsPage'))
const WatchlistPage    = lazy(() => import('../pages/watchlist/WatchlistPage'))
const AuthPage         = lazy(() => import('../pages/auth/AuthPage'))
const NotFoundPage     = lazy(() => import('../pages/not-found/NotFoundPage'))

/**
 * Route tree separated from App.jsx so route changes don't
 * require touching the provider/layout composition.
 */
export function AppRoutes() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/"         element={<HomePage />} />
          <Route path="/search"   element={<SearchPage />} />
          <Route path="/movie/:id" element={<MovieDetailsPage />} />
          <Route path="/auth"     element={<AuthPage />} />
          <Route
            path="/watchlist"
            element={
              <ProtectedRoute>
                <WatchlistPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  )
}
