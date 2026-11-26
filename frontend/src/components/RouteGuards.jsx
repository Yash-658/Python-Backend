import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export function ProtectedRoute() {
  const { token, loading } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center">Loading...</div>
  return token ? <Outlet /> : <Navigate to="/login" replace />
}

export function AdminRoute() {
  const { user, loading } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center">Loading...</div>
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/problems" replace />
}
