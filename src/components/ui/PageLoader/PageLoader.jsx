import React from 'react'

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        {/* Spinner — inline so PageLoader has zero external CSS dependencies */}
        <span className="spinner scale-125" aria-hidden="true" />
        <p className="text-white/30 text-sm font-body" aria-live="polite" role="status">
          Loading…
        </p>
      </div>
    </div>
  )
}
