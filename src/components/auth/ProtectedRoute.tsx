import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

/**
 * Gates the app routes. Waits for the initial auth check (`loading`) before
 * deciding, so a hard refresh doesn't flash the login page for signed-in users.
 */
export default function ProtectedRoute() {
  const { firebaseUser, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-black text-white/60">
        Loading…
      </div>
    )
  }

  if (!firebaseUser) return <Navigate to="/login" replace />

  return <Outlet />
}
