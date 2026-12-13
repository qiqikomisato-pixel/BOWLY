import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import pageStyles from '../../styles/page.module.css'
import styles from './NotFound.module.css'

export default function NotFound() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/')
    }
  }

  return (
    <div className={pageStyles.container}>
      <div className={styles.notFoundBox}>
        <h1 className={styles.code}>404</h1>
        <h2 className={styles.title}>{t('notFound.title')}</h2>
        <p className={styles.subtitle}>{t('notFound.subtitle')}</p>
        <button className={styles.backBtn} onClick={handleBack}>
          {t('notFound.goBack')}
        </button>
      </div>
    </div>
  )
}