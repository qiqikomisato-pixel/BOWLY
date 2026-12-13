import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useLoginMutation, useGetMeQuery } from '../../api/api'
import { setCredentials } from '../../store/slices/authSlice'
import pageStyles from '../../styles/page.module.css'
import styles from './Auth.module.css'

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const { t } = useTranslation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const [loginMutation, { isLoading, error }] = useLoginMutation()

  const from = location.state?.from?.pathname || '/profile'

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email || !password) return
    if (!isValidEmail(email)) return

    try {
      // 1. Логин
      const result = await loginMutation({ email, password }).unwrap()

      // 2. Сохраняем токены
      localStorage.setItem('accessToken', result.access_token)
      localStorage.setItem('refreshToken', result.refresh_token)

      // 3. Получаем данные пользователя через RTK Query (токен уже в заголовках)
      const meResponse = await fetch('http://localhost:8000/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${result.access_token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!meResponse.ok) {
        throw new Error('Failed to fetch user data')
      }

      const user = await meResponse.json()
      console.log('🔑 ACCESS TOKEN:', result.access_token)
      console.log('👤 USER FROM BACKEND:', user)
        // 4. Записываем в Redux
      dispatch(setCredentials({ user }))
      console.log('✅ Login: setCredentials dispatched', user)
        // 5. Редирект
      navigate(from, { replace: true })
      } catch (err) {
        console.error('Login failed:', err)
    }
  }

  const errorMessage = error?.data?.detail || ''

  return (
    <div className={pageStyles.container}>
      <div className={styles.authBox}>
        <h1 className={pageStyles.title}>{t('auth.login')}</h1>
        <p className={pageStyles.subtitle}>{t('auth.loginSubtitle')}</p>

        <form onSubmit={handleSubmit} className={styles.form} autoComplete="off">
          <div className={styles.field}>
            <label>{t('auth.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('placeholder.email')}
              required
              disabled={isLoading}
            />
          </div>

          <div className={styles.field}>
            <label>{t('auth.password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('placeholder.password')}
              required
              disabled={isLoading}
            />
          </div>

          {errorMessage && <p className={styles.error}>{errorMessage}</p>}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? t('auth.loginLoading') : t('auth.login')}
          </button>

          <p className={styles.switch}>
            {t('auth.noAccount')}{' '}
            <Link to="/register">{t('auth.registerLink')}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}