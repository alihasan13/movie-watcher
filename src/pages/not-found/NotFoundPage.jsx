import React from 'react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '../../components/ui/Button'

export default function NotFoundPage() {
  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-4 text-center page-enter"
      aria-label="Page not found"
    >
      <div className="relative mb-8">
        <span
          className="font-display text-[10rem] font-black text-white/5 leading-none select-none"
          aria-hidden="true"
        >
          404
        </span>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 rounded-2xl bg-gold-500/10 border border-gold-500/20 flex items-center justify-center text-gold-400">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
              <line x1="11" y1="8" x2="11" y2="12"/>
              <line x1="11" y1="16" x2="11.01" y2="16"/>
            </svg>
          </div>
        </div>
      </div>

      <h1 className="font-display text-3xl font-bold text-white mb-3">Scene Not Found</h1>
      <p className="text-white/40 max-w-sm font-body mb-8">
        The page you're looking for doesn't exist. Maybe it was cut from the final edit.
      </p>
      <div className="flex gap-3">
        <Link to="/"       className={buttonVariants({ variant: 'gold',  size: 'md' })}>Go Home</Link>
        <Link to="/search" className={buttonVariants({ variant: 'ghost', size: 'md' })}>Search Movies</Link>
      </div>
    </main>
  )
}
