import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { useGetSetByIdQuery } from '../../api/api'
import { addItem } from '../../store/slices/cartSlice'
import { Check } from 'lucide-react'
import pageStyles from '../../styles/page.module.css'
import styles from './SetDetail.module.css'
import { formatWeight } from '../../utils/format'

export default function SetDetail() {
  const { id } = useParams()
  const { t, i18n } = useTranslation()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const lang = i18n.language === 'en' ? 'en' : 'ru'

  const { data: product, isLoading, isError } = useGetSetByIdQuery({ id, lang })

  if (isLoading) return <div className={pageStyles.container}>{t('common.loading') || 'Загрузка...'}</div>
  if (isError || !product) return <div className={pageStyles.container}>{t('sets.notFound')}</div>

  const handleAddToCart = () => {
    // Формируем полный snapshot ингредиентов для сохранения в заказе
    const ingredientsSnapshot = product.ingredients.map(ing => ({
      id: ing.id,
      name_ru: ing.name_ru || ing.name,
      name_en: ing.name_en || ing.name,
      emoji: ing.emoji || '',
      step: ing.step || 0,
      calories: ing.calories || 0,
      protein: ing.protein || 0,
      fats: ing.fats || 0,
      carbs: ing.carbs || 0,
      weight: ing.weight || '',
    }))

    dispatch(addItem({
      id: `set-${product.id}`,
      type: 'set',
      name: product.name,
      emoji: product.emoji,
      price: product.price,
      quantity: 1,
      set_id: product.id,  // <-- ВАЖНО: ID сета для заказа
      ingredients_snapshot: ingredientsSnapshot,  // <-- Полный состав
    }))
  }

  const handleEdit = () => {
    navigate('/catalog', { state: { presetId: product.id } })
  }

  return (
    <div className={pageStyles.container}>
      <div className={styles.backWrap}>
        <button onClick={() => navigate(-1)} className={styles.backLink}>
          ← {t('common.back')}
        </button>
      </div>

      <div className={styles.detailGrid}>
        <div className={styles.imageWrapper}>
          <span className={styles.emoji}>{product.emoji}</span>
        </div>

        <div className={styles.info}>
          <h1 className={styles.title}>{product.name}</h1>

          <div className={styles.bjuBlock}>
            <span>{product.calories} {t('units.kcal')}</span>
            <span>{t('units.protein')}: {product.protein}{t('units.gram')}</span>
            <span>{t('units.fats')}: {product.fats}{t('units.gram')}</span>
            <span>{t('units.carbs')}: {product.carbs}{t('units.gram')}</span>
          </div>

          <p className={styles.description}>
            {product.description || t('sets.noDescription')}
          </p>

          <div className={styles.ingredientsBlock}>
            <h3>{t('sets.ingredients')}</h3>
            <ul className={styles.ingredientsList}>
              {product.ingredients.map((ing, index) => (
                <li key={index} className={styles.ingredientItem}>
                  <Check size={18} className={styles.checkIcon} />
                  <span>{ing.emoji} {ing.name} ({formatWeight(ing.weight, lang)})</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.actions}>
            <span className={styles.price}>{product.price} {t('units.rub')}</span>
            <div className={styles.buttons}>
              <button onClick={handleAddToCart} className={styles.btnPrimary}>
                {t('sets.addToCart')}
              </button>
              <button onClick={handleEdit} className={styles.btnSecondary}>
                {t('sets.edit')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}