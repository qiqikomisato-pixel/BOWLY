import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useGetSetsQuery } from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './Home.module.css'

export default function Home() {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'ru'

  const steps = [
    { emoji: '🍚', label: t('steps.base') },
    { emoji: '🍗', label: t('steps.protein') },
    { emoji: '🥬', label: t('steps.vegetables') },
    { emoji: '🧂', label: t('steps.sauce') },
    { emoji: '🌿', label: t('steps.topping') },
  ]

  // Реальные сеты из API (первые 3)
  const { data: setsData, isLoading } = useGetSetsQuery({
    page: 1,
    size: 3,
    category: 'all',
    lang,
  })
  const popularSets = setsData?.items || []

  return (
    <>
      <div className={pageStyles.container}>
        <h1 className={pageStyles.title}>{t('home.title')}</h1>
        <p className={pageStyles.subtitle}>{t('home.subtitle')}</p>
        <button className={styles.button} onClick={() => navigate('/catalog')}>
          {t('home.button')}
        </button>
      </div>

      <div className={styles.stepsSection}>
        <h2 className={styles.sectionTitle}>{t('home.howItWorks')}</h2>
        <div className={styles.stepsGrid}>
          {steps.map((step, index) => (
            <div key={index} className={styles.stepCard}>
              <span className={styles.stepEmoji}>{step.emoji}</span>
              <span className={styles.stepLabel}>{step.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.setsSection}>
        <div className={styles.setsHeader}>
          <h2 className={styles.sectionTitle}>{t('home.popularSets')}</h2>
          <button className={styles.viewAllBtn} onClick={() => navigate('/sets')}>
            {t('home.viewAll')}
          </button>
        </div>

        {isLoading ? (
          <p className={styles.loading}>{t('common.loading')}</p>
        ) : popularSets.length === 0 ? (
          <p className={styles.empty}>{t('sets.empty') || 'No sets yet'}</p>
        ) : (
          <div className={styles.setsGrid}>
            {popularSets.map((set) => (
              <div
                key={set.id}
                className={styles.setCard}
                onClick={() => navigate(`/sets/${set.id}`)}
              >
                <div className={styles.setImage}>🥗</div>
                <h3 className={styles.setName}>{set.name}</h3>
                <p className={styles.setIngredients}>
                  {set.description || set.ingredients?.map(i => i.name).join(', ') || ''}
                </p>
                <p className={styles.setPrice}>
                  {set.price} {t('units.rub')}
                </p>
                <button
                  className={styles.setButton}
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(`/sets/${set.id}`)
                  }}
                >
                  {t('sets.addToCart')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}