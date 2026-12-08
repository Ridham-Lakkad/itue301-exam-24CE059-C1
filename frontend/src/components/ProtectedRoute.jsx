import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/**
 * Reusable route guard.
 *
 * 1. No token  -> redirect to the public login page.
 * 2. A required role is supplied and the user has a different role
 *    -> redirect to the safe customer page (/my-parcels).
 */
export default function ProtectedRoute({ children, requiredRole }) {
  const { token, role } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-parcels" replace />
  }

  return children
}
