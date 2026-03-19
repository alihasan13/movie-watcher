import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuthUser, useAuthLoading } from '../context/AuthContext'
import { PageLoader } from '../../../components/ui/PageLoader'


export function ProtectedRoute({ children }) {
  const user    = useAuthUser()
  const loading = useAuthLoading()
  const location = useLocation()

  // Wait for localStorage session rehydration before deciding to redirect.
  // Without this, a logged-in user would see a flash redirect to /auth.
  if (loading) return <PageLoader />

  if (!user) {
    return <Navigate to="/auth" state={{ from: location }} replace />
  }

  return children
}
