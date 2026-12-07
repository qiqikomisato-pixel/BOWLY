import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const authState = useSelector(state => state.auth)
  console.log('🔐 ProtectedRoute render:', authState) // <-- ДОБАВЬ
  
  const { isAuthenticated, user } = authState
  const location = useLocation()

  if (!isAuthenticated) {
    console.log('🚫 Redirecting to login') // <-- ДОБАВЬ
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (requireAdmin && user?.role !== 'admin') {
    console.log('🚫 Redirecting to home (not admin)') // <-- ДОБАВЬ
    return <Navigate to="/" replace />
  }

  console.log('✅ Access granted') // <-- ДОБАВЬ
  return children
}