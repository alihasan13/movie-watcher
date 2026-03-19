import React from 'react'
import { BrowserRouter } from 'react-router-dom'
import { AppProviders } from './app/providers'
import { AppRoutes } from './app/routes'
import { Navbar } from './components/layout'

/**
 * App root — intentionally thin. Its only job is composition:
 *   1. BrowserRouter   — provides routing context
 *   2. AppProviders    — all context providers in dependency order
 *   3. Navbar          — persistent layout, outside Suspense so it
 *                        never disappears during page transitions
 *   4. AppRoutes       — lazy route tree with ErrorBoundary + Suspense
 *
 * No business logic, no data fetching, no state lives here.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppProviders>
        <div className="grain-overlay">
          <Navbar />
          <AppRoutes />
        </div>
      </AppProviders>
    </BrowserRouter>
  )
}
