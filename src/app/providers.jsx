import React from 'react'
import { AuthProvider } from '../features/auth'
import { WatchlistProvider } from '../features/watchlist'


export function AppProviders({ children }) {
  return (
    <AuthProvider>
      <WatchlistProvider>
        {children}
      </WatchlistProvider>
    </AuthProvider>
  )
}
