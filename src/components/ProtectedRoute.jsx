import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useGetMeQuery } from '../api/api'

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated } = useSelector(state => state.auth)
  const location = useLocation()

  // Получаем данные пользователя через API
  const { data: user, isLoading } = useGetMeQuery(undefined, {
    skip: !isAuthenticated,
  })

  // Пока данные загружаются — ничего не рендерим
  if (isLoading) {
    return null
  }

  // Если не авторизован — редирект на логин
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Если требуется админ — проверяем роль (нечувствительно к регистру)
  if (requireAdmin && user?.role?.toLowerCase() !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}