import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useRegisterMutation, useLoginMutation } from '../../api/api'
import { setCredentials } from '../../store/slices/authSlice'
import pageStyles from '../../styles/page.module.css'
import styles from './Auth.module.css'

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export default function Register() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { t } = useTranslation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [registerMutation, { isLoading: isRegistering, error: registerError }] = useRegisterMutation()
  const [loginMutation] = useLoginMutation()

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Валидация
    if (!name || !email || !password || !confirmPassword) {
      return
    }
    if (!isValidEmail(email)) {
      return
    }
    if (password.length < 6) {
      return // HTML minlength проверит, но на всякий случай
    }
    if (password !== confirmPassword) {
      return
    }

    try {
      // 1. Регистрируем пользователя
      await registerMutation({ name, email, password }).unwrap()

      // 2. Автоматически логиним (чтобы не заставлять вводить данные дважды)
      const loginResult = await loginMutation({ email, password }).unwrap()

      // 3. Сохраняем токены
      localStorage.setItem('accessToken', loginResult.access_token)
      localStorage.setItem('refreshToken', loginResult.refresh_token)

      // 4. Получаем данные пользователя
      const meResponse = await fetch('http://localhost:8000/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${loginResult.access_token}`,
        },
      })
      const user = await meResponse.json()

      // 5. Записываем в Redux
      dispatch(setCredentials({ user }))

      // 6. Редирект на профиль
      navigate('/profile', { replace: true })
    } catch (err) {
      console.error('Register failed:', err)
    }
  }

  const errorMessage = registerError?.data?.detail || ''

  return (
    <div className={pageStyles.container}>
      <div className={styles.authBox}>
        <h1 className={pageStyles.title}>{t('auth.register')}</h1>
        <p className={pageStyles.subtitle}>{t('auth.registerSubtitle')}</p>

        <form onSubmit={handleSubmit} className={styles.form} autoComplete="off">
          <div className={styles.field}>
            <label>{t('auth.name')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('placeholder.name')}
              required
              minLength={2}
              disabled={isRegistering}
            />
          </div>

          <div className={styles.field}>
            <label>{t('auth.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('placeholder.email')}
              required
              disabled={isRegistering}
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
              minLength={6}
              disabled={isRegistering}
            />
          </div>

          <div className={styles.field}>
            <label>{t('auth.confirmPassword')}</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('placeholder.password')}
              required
              minLength={6}
              disabled={isRegistering}
            />
          </div>

          {errorMessage && <p className={styles.error}>{errorMessage}</p>}

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isRegistering}
          >
            {isRegistering ? t('auth.registerLoading') : t('auth.register')}
          </button>

          <p className={styles.switch}>
            {t('auth.hasAccount')}{' '}
            <Link to="/login">{t('auth.loginLink')}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}