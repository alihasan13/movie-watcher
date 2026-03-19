import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react'

//  Mock User Database 
// Replace with Supabase Auth / Firebase Auth in production.
// The AuthContext interface (login, signup, logout, user) stays identical.
const MOCK_USERS = [
  { id: 'user_1', email: 'demo@cinevault.com', password: 'demo1234', name: 'Anthony Russo' },
  { id: 'user_2', email: 'test@cinevault.com', password: 'test1234', name: 'Film Buff' },
]

const SESSION_KEY = 'cinevault_session'

//  Split contexts to minimise re-render blast radius 
// AuthUserContext   — re-renders only on login/logout
// AuthActionsContext — never re-renders (stable callbacks)
// AuthLoadingContext — re-renders once on mount (session rehydration)
const AuthUserContext    = createContext(null)
const AuthActionsContext = createContext(null)
const AuthLoadingContext = createContext(true)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)

  // Rehydrate session from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SESSION_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        const found  = MOCK_USERS.find(
          (u) => u.id === parsed.id && u.email === parsed.email
        )
        if (found) {
          const { password: _, ...safeUser } = found
          setUser(safeUser)
        }
      }
    } catch (_) {
      localStorage.removeItem(SESSION_KEY)
    } finally {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    await new Promise((r) => setTimeout(r, 600)) // simulate network
    const found = MOCK_USERS.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.password === password
    )
    if (!found) throw new Error('Invalid email or password')
    const { password: _, ...safeUser } = found
    setUser(safeUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser))
    return safeUser
  }, [])

  const signup = useCallback(async (name, email, password) => {
    await new Promise((r) => setTimeout(r, 700))
    const exists = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    )
    if (exists) throw new Error('An account with this email already exists')
    const newUser = { id: `user_${Date.now()}`, email, name, password }
    MOCK_USERS.push(newUser)
    const { password: _, ...safeUser } = newUser
    setUser(safeUser)
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser))
    return safeUser
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  // Memoised actions object — reference never changes, zero re-renders
  const actions = useMemo(
    () => ({ login, signup, logout }),
    [login, signup, logout]
  )

  return (
    <AuthLoadingContext.Provider value={loading}>
      <AuthUserContext.Provider value={user}>
        <AuthActionsContext.Provider value={actions}>
          {children}
        </AuthActionsContext.Provider>
      </AuthUserContext.Provider>
    </AuthLoadingContext.Provider>
  )
}

//  Public hooks 

/** Returns the authenticated user object or null */
export function useAuthUser() {
  return useContext(AuthUserContext)
}

/** Returns { login, signup, logout } — stable, never causes re-renders */
export function useAuthActions() {
  const ctx = useContext(AuthActionsContext)
  if (!ctx) throw new Error('useAuthActions must be used within AuthProvider')
  return ctx
}

/** Returns loading boolean — only true during initial session rehydration */
export function useAuthLoading() {
  return useContext(AuthLoadingContext)
}

/**
 * Convenience hook that composes all three.
 * Use only in components that genuinely need all three values.
 * Prefer useAuthUser() or useAuthActions() individually to limit re-renders.
 */
export function useAuth() {
  const user    = useAuthUser()
  const actions = useAuthActions()
  const loading = useAuthLoading()
  return { user, loading, ...actions }
}
