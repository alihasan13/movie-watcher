import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuthActions } from '../../features/auth'
import { Button, buttonVariants } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'

function EyeIcon({ open }) {
  return open
    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
}

export default function AuthPage() {
  const [mode,     setMode]     = useState('login')
  const [form,     setForm]     = useState({ name: '', email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const { login, signup } = useAuthActions()
  const navigate = useNavigate()
  const location = useLocation()
  const from     = location.state?.from?.pathname || '/search'

  const onChange = (e) => { setForm((f) => ({ ...f, [e.target.name]: e.target.value })); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) { setError('Please fill in all required fields.'); return }
    if (mode === 'signup' && !form.name) { setError('Please enter your name.'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
    setLoading(true)
    try {
      mode === 'login' ? await login(form.email, form.password) : await signup(form.name, form.email, form.password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = () => { setForm({ name: '', email: 'demo@cinevault.com', password: 'demo1234' }); setMode('login'); setError('') }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-20 relative overflow-hidden" aria-label="Authentication">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-gold-500/3 blur-[100px]" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full bg-crimson-500/4 blur-[80px]" />
      </div>

      <div className="w-full max-w-md animate-scale-in">
        <div className="text-center mb-10">
          <Link to="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gold-500/15 border border-gold-500/30 flex items-center justify-center text-gold-400">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="2.18"/>
                <line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/>
              </svg>
            </div>
            <span className="font-display text-2xl font-bold">Movie<span className="text-gold-400">Watchlist</span></span>
          </Link>
          <p className="text-white/40 text-sm mt-3 font-body">
            {mode === 'login' ? 'Welcome back to your cinema' : 'Start your film journey'}
          </p>
        </div>

        <div className="bg-noir-800/60 backdrop-blur-sm border border-white/8 rounded-2xl p-8">
          <div className="flex gap-1 mb-8 bg-noir-900/60 rounded-xl p-1" role="tablist" aria-label="Authentication mode">
            {['login', 'signup'].map((m) => (
              <button key={m} role="tab" aria-selected={mode === m}
                onClick={() => { setMode(m); setError('') }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${mode === m ? 'bg-noir-700 text-white shadow-sm' : 'text-white/40 hover:text-white/70'}`}>
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} noValidate aria-label={mode === 'login' ? 'Login form' : 'Signup form'}>
            <div className="space-y-4">
              {mode === 'signup' && (
                <div>
                  <label htmlFor="name" className="block text-xs text-white/50 mb-1.5 font-medium uppercase tracking-wider">Full Name</label>
                  <Input id="name" name="name" type="text" autoComplete="name"
                    value={form.name} onChange={onChange} placeholder="Anthony Russo"
                    size="md" aria-required="true" />
                </div>
              )}
              <div>
                <label htmlFor="email" className="block text-xs text-white/50 mb-1.5 font-medium uppercase tracking-wider">Email Address</label>
                <Input id="email" name="email" type="email" autoComplete="email"
                  value={form.email} onChange={onChange} placeholder="you@example.com"
                  size="md" aria-required="true" />
              </div>
              <div>
                <label htmlFor="password" className="block text-xs text-white/50 mb-1.5 font-medium uppercase tracking-wider">Password</label>
                <div className="relative">
                  <Input id="password" name="password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={form.password} onChange={onChange}
                    placeholder="Min. 6 characters"
                    className="pr-11" size="md" aria-required="true" />
                  <button type="button" onClick={() => setShowPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
                    aria-label={showPass ? 'Hide password' : 'Show password'}>
                    <EyeIcon open={showPass} />
                  </button>
                </div>
              </div>

              {error && (
                <div role="alert" aria-live="polite"
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-crimson-500/10 border border-crimson-500/20 text-crimson-400 text-sm">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-7v2h2v-2h-2zm0-8v6h2V7h-2z"/>
                  </svg>
                  {error}
                </div>
              )}

              <Button type="submit" variant="gold" size="full" disabled={loading} aria-busy={loading} className="mt-2">
                {loading
                  ? <><span className="spinner" aria-hidden="true" />{mode === 'login' ? 'Signing in…' : 'Creating account…'}</>
                  : mode === 'login' ? 'Sign In' : 'Create Account'
                }
              </Button>
            </div>
          </form>

          {mode === 'login' && (
            <div className="mt-5 pt-5 border-t border-white/8 text-center">
              <p className="text-white/30 text-xs mb-2">Try the demo account</p>
              <button onClick={fillDemo} className="text-xs text-gold-500/70 hover:text-gold-400 transition-colors underline underline-offset-2">
                demo@cinevault.com / demo1234
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
