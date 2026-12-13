import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { setStep, resetConstructor } from '../../store/slices/constructorSlice'
import { addItem } from '../../store/slices/cartSlice'
import { 
  useGetIngredientsQuery, 
  useCreateRecipeMutation,
  useGetRecipesQuery 
} from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './MyBowl.module.css'
import { formatWeight } from '../../utils/format'

// Маппинг номеров шагов на ключи переводов
const stepToKey = {
  1: 'base',
  2: 'protein',
  3: 'vegetables',
  4: 'sauce',
  5: 'topping',
}

export default function MyBowl() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { t, i18n } = useTranslation()

  const selected = useSelector(state => state.constructorState.selected) || {}
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated)
  const lang = i18n.language === 'en' ? 'en' : 'ru'

  const [recipeName, setRecipeName] = useState('')
  const [showNameModal, setShowNameModal] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const { data: allIngredientsFlat = [], isLoading } = useGetIngredientsQuery({ lang })
  const { data: userRecipes = [] } = useGetRecipesQuery()
  const [createRecipe] = useCreateRecipeMutation()

  // Группируем ингредиенты по шагам
  const allIngredients = useMemo(() => {
    const grouped = {}
    allIngredientsFlat.forEach(item => {
      if (!grouped[item.step]) grouped[item.step] = []
      grouped[item.step].push(item)
    })
    return grouped
  }, [allIngredientsFlat])

  // Собираем список выбранных ингредиентов с полными данными
  const selectedItems = useMemo(() => {
    const items = []
    Object.keys(selected).forEach(stepKey => {
      const stepNum = parseInt(stepKey)
      const selectedIds = selected[stepKey]
      if (!selectedIds) return
      const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
      const options = allIngredients[stepNum] || []
      ids.forEach(id => {
        const option = options.find(o => o.id === id)
        if (option) {
          items.push({ ...option, step: stepNum })
        }
      })
    })
    return items
  }, [selected, allIngredients])

  const isEmpty = selectedItems.length === 0

  // Подсчёт итогов (parseFloat для weight и price, чтобы не было конкатенации строк)
  const totals = useMemo(() => {
    return selectedItems.reduce(
      (acc, item) => ({
        calories: acc.calories + (parseFloat(item.calories) || 0),
        protein: acc.protein + (parseFloat(item.protein) || 0),
        fats: acc.fats + (parseFloat(item.fats) || 0),
        carbs: acc.carbs + (parseFloat(item.carbs) || 0),
        weight: acc.weight + (parseFloat(item.weight) || 0),
        price: acc.price + (parseFloat(item.price) || 0),
      }),
      { calories: 0, protein: 0, fats: 0, carbs: 0, weight: 0, price: 0 }
    )
  }, [selectedItems])

  // Собираем payload ingredients для Recipe
  const buildIngredientsPayload = () => {
    const payload = {}
    Object.keys(selected).forEach(stepKey => {
      const stepNum = parseInt(stepKey)
      const selectedIds = selected[stepKey]
      if (!selectedIds) return
      if (stepNum === 3) {
        payload[stepNum] = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
      } else {
        payload[stepNum] = Array.isArray(selectedIds) ? selectedIds[0] : selectedIds
      }
    })
    return payload
  }


  // Поиск существующего рецепта с точно таким же составом
  const findExistingRecipe = (ingredientsPayload) => {
    const payloadStr = JSON.stringify(ingredientsPayload)
    console.log('🔍 Ищем дубликат рецепта:', payloadStr)
    console.log('📋 Доступные рецепты:', userRecipes)
    
    const found = userRecipes.find(recipe => {
      const recipeStr = JSON.stringify(recipe.ingredients)
      console.log('🔄 Сравниваем с:', recipeStr, '→', recipeStr === payloadStr)
      return recipeStr === payloadStr
    })
    
    console.log('✅ Найден дубликат:', found)
    return found
  }

  // Генерация уникального имени (если такое уже есть)
  const getUniqueName = (baseName) => {
    let finalName = baseName
    let counter = 2
    while (userRecipes.some(r => r.name === finalName)) {
      finalName = `${baseName} (${counter})`
      counter++
    }
    return finalName
  }

  const handleAddToCartClick = () => {
    if (isEmpty) return

    const ingredientsPayload = buildIngredientsPayload()
    const existingRecipe = findExistingRecipe(ingredientsPayload)

    // Если такой боул уже есть — сразу добавляем его в корзину, модалку не показываем
    if (existingRecipe) {
      const cartItem = {
        id: existingRecipe.id,
        type: 'custom',
        name: existingRecipe.name,
        price: existingRecipe.total_price,
        quantity: 1,
        recipe_id: existingRecipe.id,
        ingredients: existingRecipe.ingredients,
        nutrition: {
          calories: existingRecipe.total_calories,
          protein: existingRecipe.total_protein,
          fats: existingRecipe.total_fats,
          carbs: existingRecipe.total_carbs,
        },
        emoji: '🥗',
      }
      dispatch(addItem(cartItem))
      dispatch(resetConstructor())
      navigate('/cart')
      return
    }

    // Иначе показываем модалку
    setShowNameModal(true)
  }

  const confirmAddToCart = async () => {
    setIsSaving(true)
    try {
      let recipeId = null

      // Если залогинен — сохраняем рецепт в БД
      if (isAuthenticated) {
        const baseName = recipeName.trim() || `Мой боул ${new Date().toLocaleDateString('ru-RU')}`
        const uniqueName = getUniqueName(baseName)

        const recipePayload = {
          name: uniqueName,
          ingredients: buildIngredientsPayload(),
          total_price: totals.price,
          total_calories: totals.calories,
          total_protein: totals.protein,
          total_fats: totals.fats,
          total_carbs: totals.carbs,
        }

        try {
          const created = await createRecipe(recipePayload).unwrap()
          recipeId = created.id
        } catch (err) {
          console.error('Failed to save recipe:', err)
        }
      }

      // Добавляем в корзину
      const cartItem = {
        id: recipeId || `custom-${Date.now()}`,
        type: 'custom',
        name: recipeName.trim() || `Мой боул ${new Date().toLocaleDateString('ru-RU')}`,
        price: totals.price,
        quantity: 1,
        recipe_id: recipeId,
        ingredients: buildIngredientsPayload(),
        nutrition: {
          calories: totals.calories,
          protein: totals.protein,
          fats: totals.fats,
          carbs: totals.carbs,
        },
        emoji: '🥗',
      }

      dispatch(addItem(cartItem))
      dispatch(resetConstructor())
      setShowNameModal(false)
      setRecipeName('')
      navigate('/cart')
    } catch (err) {
      console.error('Failed to add to cart:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const handleEdit = () => {
    const lastFilledStep = Math.max(...Object.keys(selected).map(Number), 1)
    dispatch(setStep(lastFilledStep))
    navigate('/catalog')
  }

  if (isLoading) {
    return (
      <div className={pageStyles.container}>
        <h1 className={pageStyles.title}>{t('myBowl.title')}</h1>
        <p className={pageStyles.subtitle}>{t('common.loading')}</p>
      </div>
    )
  }

  // Заглушка, если конструктор пустой
  if (isEmpty) {
    return (
      <div className={pageStyles.container}>
        <h1 className={pageStyles.title}>{t('myBowl.title')}</h1>
        <div className={styles.emptyState}>
          <span className={styles.emptyEmoji}>🥗</span>
          <p className={styles.emptyText}>{t('myBowl.empty')}</p>
          <button onClick={() => navigate('/catalog')} className={styles.emptyBtn}>
            {t('myBowl.goToCatalog')}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('myBowl.title')}</h1>
      <p className={pageStyles.subtitle}>{t('myBowl.subtitle')}</p>

      <div className={styles.bowlPreview}>
        <div className={styles.bowlEmoji}>🥗</div>
        <div className={styles.bowlStats}>
          <span>⚖️ {Math.round(totals.weight)}{t('units.gram')}</span>
          <span>🧩 {selectedItems.length} {t('myBowl.ingredients')}</span>
          <span>💰 {Math.round(totals.price)} {t('units.rub')}</span>
        </div>
      </div>

      <div className={styles.nutritionBlock}>
        <div className={styles.nutritionItem}>
          <span className={styles.nutritionIcon}>💪</span>
          <span className={styles.nutritionValue}>{totals.protein.toFixed(1)}{t('units.gram')}</span>
          <span className={styles.nutritionLabel}>{t('units.protein')}</span>
        </div>
        <div className={styles.nutritionItem}>
          <span className={styles.nutritionIcon}>🧈</span>
          <span className={styles.nutritionValue}>{totals.fats.toFixed(1)}{t('units.gram')}</span>
          <span className={styles.nutritionLabel}>{t('units.fats')}</span>
        </div>
        <div className={styles.nutritionItem}>
          <span className={styles.nutritionIcon}>🌾</span>
          <span className={styles.nutritionValue}>{totals.carbs.toFixed(1)}{t('units.gram')}</span>
          <span className={styles.nutritionLabel}>{t('units.carbs')}</span>
        </div>
        <div className={styles.nutritionItem}>
          <span className={styles.nutritionIcon}>🔥</span>
          <span className={styles.nutritionValue}>{Math.round(totals.calories)}</span>
          <span className={styles.nutritionLabel}>{t('units.kcal')}</span>
        </div>
      </div>

      <div className={styles.ingredientsList}>
        {selectedItems.map((item, index) => (
          <div key={`${item.step}-${item.id}-${index}`} className={styles.ingredientItem}>
            <span className={styles.ingredientEmoji}>{item.emoji}</span>
            <div className={styles.ingredientInfo}>
              <span className={styles.ingredientName}>{item.name}</span>
              <span className={styles.ingredientCategory}>
                {t(`steps.${stepToKey[item.step]}`)}
              </span>
            </div>
            <span className={styles.ingredientWeight}>
              {formatWeight(item.weight, lang)}
            </span>
            <span className={styles.ingredientCalories}>
              {Math.round(item.calories)} {t('units.kcal')} · {Math.round(item.price)} {t('units.rub')}
            </span>
          </div>
        ))}
      </div>

      <div className={styles.actions}>
        <button onClick={handleEdit} className={styles.editBtn}>
          {t('myBowl.edit')}
        </button>
        <button onClick={handleAddToCartClick} className={styles.addToCartBtn}>
          {t('myBowl.addToCart')}
        </button>
      </div>

      {/* Модальное окно для названия боула */}
      {showNameModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3 className={styles.modalTitle}>{t('myBowl.nameYourBowl')}</h3>
            <input
              type="text"
              value={recipeName}
              onChange={(e) => setRecipeName(e.target.value)}
              placeholder={t('myBowl.bowlNamePlaceholder')}
              className={styles.modalInput}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') confirmAddToCart()
              }}
            />
            <div className={styles.modalActions}>
              <button
                onClick={() => {
                  setShowNameModal(false)
                  setRecipeName('')
                }}
                className={styles.modalCancel}
                disabled={isSaving}
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={confirmAddToCart}
                className={styles.modalConfirm}
                disabled={isSaving}
              >
                {isSaving ? t('myBowl.saving') : t('myBowl.confirmAdd')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
