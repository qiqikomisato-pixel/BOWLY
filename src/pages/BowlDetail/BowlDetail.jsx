import { useState, useEffect, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { 
  useGetRecipeByIdQuery, 
  useUpdateRecipeMutation, 
  useGetIngredientsQuery,
  useGetRecipesQuery 
} from '../../api/api'
import { addItem } from '../../store/slices/cartSlice'
import { resetConstructor, setStep, selectIngredient } from '../../store/slices/constructorSlice'
import { Check } from 'lucide-react'
import pageStyles from '../../styles/page.module.css'
import styles from './BowlDetail.module.css'
import { formatWeight } from '../../utils/format'
import NotFound from '../NotFound/NotFound'
// Маппинг шагов на ключи переводов
const stepToKey = {
  1: 'base',
  2: 'protein',
  3: 'vegetables',
  4: 'sauce',
  5: 'topping',
}

export default function BowlDetail() {
    const { id } = useParams()
    const navigate = useNavigate()
    const { t, i18n } = useTranslation()
    const dispatch = useDispatch()
    const lang = i18n.language === 'en' ? 'en' : 'ru'

    const { data: recipe, isLoading, isError } = useGetRecipeByIdQuery(id)
    const [updateRecipe, { isLoading: isUpdating }] = useUpdateRecipeMutation()
    const { data: allIngredients = [] } = useGetIngredientsQuery({ lang })
    const { data: recipes = [] } = useGetRecipesQuery()
    
    const [isEditing, setIsEditing] = useState(false)
    const [newName, setNewName] = useState('')

    useEffect(() => {
      if (recipe) {
        setNewName(recipe.name)
      }
    }, [recipe])

    // Собираем список ингредиентов с полными данными
    const selectedItems = useMemo(() => {
      if (!recipe || !allIngredients.length) return []

      const items = []
      const ingredients = recipe.ingredients

      Object.keys(ingredients).forEach(stepKey => {
        const stepNum = parseInt(stepKey)
        const selectedIds = ingredients[stepKey]
        const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
        
        ids.forEach(ingId => {
          const ingredient = allIngredients.find(i => i.id === ingId)
          if (ingredient) {
            items.push({ ...ingredient, step: stepNum })
          }
        })
      })

      return items
    }, [recipe, allIngredients])

    const [renameError, setRenameError] = useState('')

    const handleSaveName = async () => {
      setRenameError('')
    
      if (!newName.trim()) {
        setRenameError('bowlDetail.emptyName')
        return
      }

      if (newName.trim() === recipe.name) {
        setIsEditing(false)
        return
      }

      // Проверяем дубликат среди уже загруженных рецептов
      const duplicate = recipes.find(r => r.name === newName.trim() && r.id !== recipe.id)

      if (duplicate) {
        setRenameError('bowlDetail.nameExists')
        return
      }

      try {
        await updateRecipe({ id: recipe.id, name: newName.trim() }).unwrap()
        setIsEditing(false)
      } catch (err) {
        setRenameError('bowlDetail.renameError')
        console.error('Ошибка при переименовании:', err)
      }
    }

  const handleAddToCart = () => {
    dispatch(addItem({
      id: recipe.id,
      type: 'custom',
      name: recipe.name,
      price: recipe.total_price,
      quantity: 1,
      recipe_id: recipe.id,
      ingredients: recipe.ingredients,
      nutrition: {
        calories: recipe.total_calories,
        protein: recipe.total_protein,
        fats: recipe.total_fats,
        carbs: recipe.total_carbs,
      },
      emoji: '🥗',
    }))
    navigate('/cart')
  }

  const handleEdit = () => {
    // Сбрасываем конструктор и заполняем ингредиентами из рецепта
    dispatch(resetConstructor())
    
    const ingredients = recipe.ingredients
    Object.keys(ingredients).forEach(stepKey => {
      const stepNum = parseInt(stepKey)
      const selectedIds = ingredients[stepKey]
      const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
      
      ids.forEach(ingId => {
        dispatch(selectIngredient({ step: stepNum, id: ingId }))
      })
    })
    
    // Переходим на последний заполненный шаг
    const lastStep = Math.max(...Object.keys(ingredients).map(Number), 1)
    dispatch(setStep(lastStep))
    
    navigate('/catalog')
  }

  if (isLoading) return <div className={pageStyles.container}>{t('common.loading')}</div>
  
  if (isError || !recipe) {
    return <NotFound />
  }

  return (
    <div className={pageStyles.container}>
      <div className={styles.backWrap}>
        <button onClick={() => navigate('/profile?tab=recipes')} className={styles.backLink}>
            ← {t('common.back')}
        </button>
      </div>
      
      <div className={styles.detailGrid}>
        <div className={styles.imageWrapper}>
          <span className={styles.emoji}>🥗</span>
        </div>
        
        <div className={styles.info}>
          {/* Название с возможностью редактирования */}
          {isEditing ? (
            <div className={styles.editNameBlock}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                onBlur={handleSaveName}
                autoFocus
                className={styles.nameInput}
              />
              <button 
                onClick={handleSaveName} 
                disabled={isUpdating}
                className={styles.saveBtn}
              >
                {isUpdating ? '...' : '✓'}
              </button>
            </div>
          ) : (
            <h1 
              className={styles.title}
              onClick={() => setIsEditing(true)} 
              title={t('bowlDetail.clickToRename')}
            >
              {recipe.name} ✏️
            </h1>
            )}
            {renameError && (
                <p className={styles.renameError}>{t(renameError)}</p>
            )}
          <div className={styles.bjuBlock}>
            <span>🔥 {Math.round(recipe.total_calories)} {t('units.kcal')}</span>
            <span>💪 {recipe.total_protein.toFixed(1)}{t('units.gram')} {t('units.protein')}</span>
            <span>🧈 {recipe.total_fats.toFixed(1)}{t('units.gram')} {t('units.fats')}</span>
            <span>🌾 {recipe.total_carbs.toFixed(1)}{t('units.gram')} {t('units.carbs')}</span>
          </div>

          <div className={styles.ingredientsBlock}>
            <h3>{t('sets.ingredients')}</h3>
            <ul className={styles.ingredientsList}>
              {selectedItems.map((ing, index) => (
                <li key={`${ing.step}-${ing.id}-${index}`} className={styles.ingredientItem}>
                  <Check size={18} className={styles.checkIcon} />
                  <span>{ing.emoji} {ing.name} ({formatWeight(ing.weight, lang)})</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.actions}>
            <span className={styles.price}>{recipe.total_price} {t('units.rub')}</span>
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