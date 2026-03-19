import React, { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthUser, useAuthActions } from '../../../features/auth'
import { useWatchlist } from '../../../features/watchlist'
import { useScrollDirection } from '../../../hooks'
import { Button, buttonVariants } from '../../ui/Button'

function FilmIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="2.18"/>
      <line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/>
      <line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/>
      <line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>
      <line x1="17" y1="17" x2="22" y2="17"/>
    </svg>
  )
}
function SearchIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
}
function BookmarkIcon({ filled }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
}
function UserIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
}
function LogoutIcon() {
  return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
}

export default function Navbar() {
  const user          = useAuthUser()
  const { logout }    = useAuthActions()
  const { watchlist } = useWatchlist()
  const scrollDir     = useScrollDirection()
  const navigate      = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/'); setMenuOpen(false) }

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-transform duration-300 ${
        scrollDir === 'down' && !menuOpen ? '-translate-y-full' : 'translate-y-0'
      }`}
      role="banner"
    >
      <div className="absolute inset-0 bg-noir-950/80 backdrop-blur-md border-b border-white/5" aria-hidden="true" />

      <nav className="relative max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between" aria-label="Main navigation">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 group" aria-label="Movie Watchlist home">
          <div className="w-8 h-8 rounded-lg bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400 group-hover:bg-gold-500/25 transition-colors">
            <FilmIcon />
          </div>
          <span className="font-display text-lg font-bold text-white hidden sm:block">
            Movie<span className="text-gold-400">Watchlist</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-6">
          <NavLink to="/search" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <span className="flex items-center gap-1.5"><SearchIcon /> Search</span>
          </NavLink>
          {user && (
            <NavLink to="/watchlist" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              <span className="flex items-center gap-1.5 relative">
                <BookmarkIcon />
                Watchlist
                {watchlist.length > 0 && (
                  <span className="absolute -top-2 -right-3 w-4 h-4 rounded-full bg-gold-500 text-noir-950 text-[10px] font-bold flex items-center justify-center" aria-label={`${watchlist.length} items`}>
                    {watchlist.length > 9 ? '9+' : watchlist.length}
                  </span>
                )}
              </span>
            </NavLink>
          )}
        </div>

        {/* Auth — desktop */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10">
                <div className="w-6 h-6 rounded-full bg-gold-500/20 flex items-center justify-center"><UserIcon /></div>
                <span className="text-sm text-white/80 font-medium">{user.name}</span>
              </div>
              <Button variant="ghost" size="xs" onClick={handleLogout} aria-label="Log out">
                <LogoutIcon /> Logout
              </Button>
            </div>
          ) : (
            <Link to="/auth" className={buttonVariants({ variant: 'gold', size: 'sm' })}>Sign In</Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg hover:bg-white/5 transition-colors"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span className={`block w-5 h-0.5 bg-white transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-2' : ''}`} />
          <span className={`block w-5 h-0.5 bg-white transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-0.5 bg-white transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div id="mobile-menu" className="md:hidden absolute top-16 left-0 right-0 bg-noir-900/95 backdrop-blur-md border-b border-white/10 animate-slide-down" role="navigation" aria-label="Mobile navigation">
          <div className="px-4 py-4 flex flex-col gap-1">
            <NavLink to="/search" onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-gold-400 bg-gold-500/10' : 'text-white/70 hover:text-white hover:bg-white/5'}`}>
              <SearchIcon /> Search Movies
            </NavLink>
            {user && (
              <NavLink to="/watchlist" onClick={() => setMenuOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'text-gold-400 bg-gold-500/10' : 'text-white/70 hover:text-white hover:bg-white/5'}`}>
                <BookmarkIcon /> Watchlist
                {watchlist.length > 0 && (
                  <span className="ml-auto text-xs bg-gold-500 text-noir-950 font-bold px-1.5 py-0.5 rounded-full">{watchlist.length}</span>
                )}
              </NavLink>
            )}
            <div className="border-t border-white/10 mt-2 pt-3">
              {user ? (
                <div className="flex items-center justify-between px-3">
                  <span className="text-sm text-white/70 flex items-center gap-2"><UserIcon /> {user.name}</span>
                  <Button variant="ghost" size="xs" onClick={handleLogout}><LogoutIcon /> Logout</Button>
                </div>
              ) : (
                <Link to="/auth" onClick={() => setMenuOpen(false)} className={buttonVariants({ variant: 'gold', size: 'full' })}>
                  Sign In to Movie Watchlist
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
