import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useDispatch, useSelector } from 'react-redux'
import { setStep, selectIngredient } from '../../store/slices/constructorSlice'
import { useGetIngredientsQuery } from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './Catalog.module.css'
import { formatWeight } from '../../utils/format'

export default function Catalog() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { t, i18n } = useTranslation()

  const step = useSelector(state => state.constructorState.step)
  const selected = useSelector(state => state.constructorState.selected) || {}
  const lang = i18n.language === 'en' ? 'en' : 'ru'
  const totalSteps = 5

  const { data: allIngredientsFlat = [], isLoading } = useGetIngredientsQuery({ lang })

  const allIngredients = useMemo(() => {
    const grouped = {}
    allIngredientsFlat.forEach(item => {
      if (!grouped[item.step]) grouped[item.step] = []
      grouped[item.step].push(item)
    })
    return grouped
  }, [allIngredientsFlat])

  const currentOptions = allIngredients[step] || []

  const stepsData = {
    1: { title: t('steps.base'), description: t('catalog.stepDescriptions.base'), multiple: false },
    2: { title: t('steps.protein'), description: t('catalog.stepDescriptions.protein'), multiple: false },
    3: { title: t('steps.vegetables'), description: t('catalog.stepDescriptions.vegetables'), multiple: true, maxSelect: 3 },
    4: { title: t('steps.sauce'), description: t('catalog.stepDescriptions.sauce'), multiple: false, canSkip: true },
    5: { title: t('steps.topping'), description: t('catalog.stepDescriptions.topping'), multiple: false, canSkip: true },
  }

  const currentData = stepsData[step] || stepsData[1]

  const nutrition = useMemo(() => {
    const total = { calories: 0, protein: 0, fats: 0, carbs: 0 }
    Object.keys(selected).forEach(stepKey => {
      const stepNum = parseInt(stepKey)
      const selectedIds = selected[stepKey]
      if (!selectedIds) return
      const ids = Array.isArray(selectedIds) ? selectedIds : [selectedIds]
      const options = allIngredients[stepNum] || []
      ids.forEach(id => {
        const option = options.find(o => o.id === id)
        if (option) {
          total.calories += option.calories || 0
          total.protein += option.protein || 0
          total.fats += option.fats || 0
          total.carbs += option.carbs || 0
        }
      })
    })
    return total
  }, [selected, allIngredients])

  const handleSelect = (id) => {
    dispatch(selectIngredient({ step, id }))
  }

  const isSelected = (id) => {
    if (currentData.multiple) {
      return (selected[step] || []).includes(id)
    }
    return selected[step] === id
  }

  const isStepValid = () => {
    if (step === 3) return true
    if (currentData.canSkip) return true
    return selected[step] !== null && selected[step] !== undefined && selected[step] !== ''
  }

  const nextStep = () => {
    if (step < totalSteps) dispatch(setStep(step + 1))
  }

  const prevStep = () => {
    if (step > 1) dispatch(setStep(step - 1))
  }

  if (isLoading) {
    return (
      <div className={pageStyles.container}>
        <h1 className={pageStyles.title}>{t('catalog.title')}</h1>
        <p className={pageStyles.subtitle}>{t('common.loading')}</p>
      </div>
    )
  }

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('catalog.title')}</h1>
      <p className={pageStyles.subtitle}>{t('catalog.subtitle')}</p>

      <div className={styles.stepsIndicator}>
        {[1, 2, 3, 4, 5].map((num) => (
          <div key={num} className={`${styles.stepDot} ${step === num ? styles.active : ''}`}>
            {num}
          </div>
        ))}
      </div>

      <div className={styles.stepContent}>
        <h2 className={styles.stepTitle}>{currentData.title}</h2>
        <p className={styles.stepDescription}>{currentData.description}</p>

        {/* Подсказка для одиночного выбора */}
        {!currentData.multiple && (
          <p className={styles.singleSelectHint}>
            {t('catalog.singleSelect')}
          </p>
        )}

        {currentData.multiple && (
          <p className={styles.selectionCount}>
            {t('catalog.selected')}: {(selected[step] || []).length} / {currentData.maxSelect}
          </p>
        )}

        <div className={styles.optionsGrid}>
          {currentOptions.map((option) => (
            <div
              key={option.id}
              className={`${styles.optionCard} ${isSelected(option.id) ? styles.selected : ''}`}
              onClick={() => handleSelect(option.id)}
            >
              <div className={styles.optionEmoji}>{option.emoji}</div>
              <div className={styles.optionName}>{option.name}</div>
              <div className={styles.optionTooltip}>
                {formatWeight(option.weight, lang)} · {option.calories} {t('units.kcal')}
                {option.description && (
                  <span className={styles.optionDescription}>{option.description}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.stepNav}>
        <button onClick={prevStep} disabled={step === 1}>
          {t('catalog.back')}
        </button>
        <button
          onClick={() => {
            if (step === totalSteps) {
              dispatch(setStep(1)) 
              navigate('/my-bowl')
            } else {
              nextStep()
            }
          }}
          disabled={!isStepValid()}
        >
          {step === totalSteps ? t('catalog.finish') : t('catalog.next')}
        </button>
      </div>

      <div className={styles.nutritionBar}>
        <span>🔥 {Math.round(nutrition.calories)} {t('units.kcal')}</span>
        <span>💪 {nutrition.protein.toFixed(1)}{t('units.gram')} {t('units.protein')}</span>
        <span>🧈 {nutrition.fats.toFixed(1)}{t('units.gram')} {t('units.fats')}</span>
        <span>🌾 {nutrition.carbs.toFixed(1)}{t('units.gram')} {t('units.carbs')}</span>
      </div>
    </div>
  )
}