import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSelector, useDispatch } from 'react-redux'
import { useCreateOrderMutation } from '../../api/api'
import { clearCart } from '../../store/slices/cartSlice'
import pageStyles from '../../styles/page.module.css'
import styles from './Checkout.module.css'

export default function Checkout() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { t } = useTranslation()
  const { items, totalPrice } = useSelector(state => state.cart)
  const currentUser = useSelector(state => state.auth.user)
  const [createOrder, { isLoading, error }] = useCreateOrderMutation()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [validationError, setValidationError] = useState('')

  const [formData, setFormData] = useState({
    address: currentUser?.address || '',
    date: '',
    time: '12:00',
    comment: '',
  })

  useEffect(() => {
    if (items.length === 0 && !isSubmitting) navigate('/cart')
  }, [items, navigate, isSubmitting])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setValidationError('')
  }

  // Минимальное допустимое время = сейчас + 2 часа
  const minDateTime = new Date(Date.now() + 2 * 60 * 60 * 1000)
  const minDateStr = minDateTime.toISOString().split('T')[0]
  const minTimeStr = minDateTime.toTimeString().slice(0, 5)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setValidationError('')

    if (!formData.date || !formData.time) {
      setValidationError(t('checkout.selectDateTime') || 'Выберите дату и время')
      return
    }

    const selected = new Date(`${formData.date}T${formData.time}`)
    if (selected < minDateTime) {
      setValidationError(t('checkout.tooEarly'))
      return
    }

    setIsSubmitting(true)

    const orderItems = items.map(item => ({
      type: item.type || 'set',
      set_id: item.type === 'set'
        ? (typeof item.set_id === 'number' ? item.set_id : parseInt(item.set_id))
        : null,
      recipe_id: item.type === 'custom'
        ? (typeof item.recipe_id === 'number' ? item.recipe_id : parseInt(item.recipe_id))
        : null,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      ingredients_snapshot: item.type === 'custom' ? item.ingredients : null,
    }))

    const orderPayload = {
      items: orderItems,
      delivery_address: formData.address,
      delivery_date: formData.date,
      delivery_time: formData.time,
      comment: formData.comment || null,
    }

    try {
      await createOrder(orderPayload).unwrap()
      dispatch(clearCart())
      navigate('/profile', { state: { activeTab: 'orders' } })
    } catch (err) {
      console.error('Order failed:', err)
      setIsSubmitting(false)
    }
  }

  if (items.length === 0 && !isSubmitting) return null

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('checkout.title')}</h1>
      <p className={pageStyles.subtitle}>{t('checkout.subtitle')}</p>

      <form onSubmit={handleSubmit} className={styles.checkoutForm}>
        <div className={styles.field}>
          <label>{t('checkout.address')}</label>
          <input type="text" name="address" value={formData.address}
            onChange={handleChange} required placeholder={t('checkout.addressPlaceholder')} />
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label>{t('checkout.date')}</label>
            <input type="date" name="date" value={formData.date}
              onChange={handleChange} required min={minDateStr} />
          </div>
          <div className={styles.field}>
            <label>{t('checkout.time')}</label>
            <input type="time" name="time" value={formData.time}
              onChange={handleChange} required
              min={formData.date === minDateStr ? minTimeStr : undefined} />
          </div>
        </div>

        <div className={styles.field}>
          <label>{t('checkout.comment')}</label>
          <textarea name="comment" value={formData.comment}
            onChange={handleChange} rows={3} placeholder={t('checkout.commentPlaceholder')} />
        </div>

        <div className={styles.summary}>
          <span>{t('checkout.total')}</span>
          <span className={styles.totalPrice}>{totalPrice} {t('units.rub')}</span>
        </div>

        {validationError && <p className={styles.error}>{validationError}</p>}
        {error && !validationError && (
          <p className={styles.error}>
            {typeof error?.data?.detail === 'string' ? error.data.detail
              : Array.isArray(error?.data?.detail) ? (error.data.detail[0]?.msg || t('checkout.error'))
              : t('checkout.error')}
          </p>
        )}

        <button type="submit" className={styles.submitBtn} disabled={isLoading}>
          {isLoading ? t('checkout.processing') : t('checkout.confirm')}
        </button>
      </form>
    </div>
  )
}