import React from 'react'

/**
 * Shimmer skeleton matching MovieCard's exact layout.
 */
export function MovieCardSkeleton() {
  return (
    <div
      className="rounded-xl overflow-hidden bg-noir-800"
      aria-hidden="true"
      data-testid="movie-card-skeleton"
    >
      <div className="aspect-[2/3] shimmer" />
      <div className="p-3 space-y-2">
        <div className="h-4 shimmer rounded w-3/4" />
        <div className="h-3 shimmer rounded w-1/2" />
        <div className="h-8 shimmer rounded mt-3" />
      </div>
    </div>
  )
}
