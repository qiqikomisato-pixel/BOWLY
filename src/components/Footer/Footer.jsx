import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import styles from './Footer.module.css'

export default function Footer() {
  const { t } = useTranslation()
  const currentYear = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        
        {/* Левая часть: логотип и описание */}
        <div className={styles.brand}>
          <Link to="/" className={styles.logo}>BOWLY 🥗</Link>
          <p className={styles.description}>
            Собери свой идеальный обед за 5 шагов. Просто, вкусно, полезно.
          </p>
        </div>

        {/* Средняя часть: навигация */}
        <div className={styles.links}>
          <Link to="/" className={styles.title}>
            {t('header.home')}
          </Link>
          <Link to="/sets" className={styles.link}>{t('header.sets')}</Link>
          <Link to="/catalog" className={styles.link}>{t('header.catalog')}</Link>
        </div>

        {/* Правая часть: контакты (заглушка) */}
        <div className={styles.links}>
          <h4 className={styles.title}>Контакты</h4>
          <a href="tel:+79991234567" className={styles.link}>+7 (964) ***-**-**</a>
          <a href="mailto:hello@bowly.ru" className={styles.link}>hello@bowly.ru</a>
        </div>

      </div>

      {/* Нижняя полоса с копирайтом */}
      <div className={styles.bottom}>
        <p>© {currentYear} BOWLY. Все права защищены.</p>
      </div>
    </footer>
  )
}