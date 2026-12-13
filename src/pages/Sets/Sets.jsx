import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { addItem } from '../../store/slices/cartSlice'
import { useGetSetsQuery } from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './Sets.module.css'

export default function Sets() {
  const dispatch = useDispatch()
  const { t, i18n } = useTranslation()
  
  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(1)
  
  const lang = i18n.language === 'en' ? 'en' : 'ru'

  const { data, isLoading, isError } = useGetSetsQuery({ page, size: 12, category: filter, lang })
  
  const filters = [
    { id: 'all', label: t('sets.filters.all') },
    { id: 'chicken', label: t('sets.filters.chicken') },
    { id: 'seafood', label: t('sets.filters.seafood') },
    { id: 'vegan', label: t('sets.filters.vegan') },
    { id: 'spicy', label: t('sets.filters.spicy') },
  ]

  const handleFilterChange = (id) => {
    setFilter(id)
    setPage(1)
  }

  if (isLoading) {
    return (
      <div className={pageStyles.container}>
        <h1 className={pageStyles.title}>{t('sets.title')}</h1>
        <p className={pageStyles.subtitle}>{t('common.loading')}</p>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={pageStyles.container}>
        <h1 className={pageStyles.title}>{t('sets.title')}</h1>
        <p className={pageStyles.subtitle}>{t('common.error')}</p>
      </div>
    )
  }

  const handleAddToCart = (e, product) => {
    e.preventDefault()
    e.stopPropagation()
    
    dispatch(addItem({
      id: `set-${product.id}`,  // <-- Стабильный id (без Date.now())
      type: 'set',
      name: product.name,
      emoji: product.emoji,
      price: product.price,
      quantity: 1,
      set_id: product.id,
      ingredients: Array.isArray(product.ingredients) 
        ? product.ingredients.map(ing => ing.name).join(', ')
        : product.ingredients
    }))
  }

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('sets.title')}</h1>
      <p className={pageStyles.subtitle}>{t('sets.subtitle')}</p>

      <div className={styles.filters}>
        {filters.map(f => (
          <button
            key={f.id}
            className={`${styles.filterBtn} ${filter === f.id ? styles.activeFilter : ''}`}
            onClick={() => handleFilterChange(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className={styles.setsGrid}>
        {data?.items.map(product => (
          <Link 
            to={`/sets/${product.id}`} 
            key={product.id} 
            className={styles.setCard}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <div className={styles.setEmoji}>{product.emoji || '🥗'}</div>
            <h3 className={styles.setName}>{product.name}</h3>
            <div className={styles.setTags}>
              {product.tags && product.tags.map((tag, i) => {
                const translatedTag = tag === 'Хит' ? t('tags.hit') : 
                                      tag === 'Новинка' ? t('tags.new') : tag;
                return <span key={i} className={styles.tag}>{translatedTag}</span>;
              })}
            </div>
            <div className={styles.setNutrition}>
              <span>🔥 {product.calories || 0} {t('units.kcal')}</span>
              <span>💪 {product.protein || 0}{t('units.gram')}</span>
              <span>🧈 {product.fats || 0}{t('units.gram')}</span>
              <span>🌾 {product.carbs || 0}{t('units.gram')}</span>
            </div>
            <div className={styles.setFooter}>
              <span className={styles.setPrice}>{product.price} {t('units.rub')}</span>
              <button 
                className={styles.addBtn}
                onClick={(e) => handleAddToCart(e, product)}
              >
                {t('sets.addToCart')}
              </button>
            </div>
          </Link>
        ))}
      </div>

      {data && data.pages > 1 && (
        <div className={styles.pagination}>
          <button 
            className={styles.pageBtn}
            disabled={page === 1} 
            onClick={() => setPage(p => p - 1)}
          >
            {t('common.back')}
          </button>
          
          <span className={styles.pageInfo}>
            {t('sets.page')} {data.page} {t('sets.of')} {data.pages}
          </span>
          
          <button 
            className={styles.pageBtn}
            disabled={page === data.pages} 
            onClick={() => setPage(p => p + 1)}
          >
            {t('common.forward')}
          </button>
        </div>
      )}
    </div>
  )
}