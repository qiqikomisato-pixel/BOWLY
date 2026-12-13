import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { removeItem, updateQuantity } from '../../store/slices/cartSlice'
import pageStyles from '../../styles/page.module.css'
import styles from './Cart.module.css'

export default function Cart() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { t } = useTranslation()
  const { items, totalCount, totalPrice } = useSelector(state => state.cart)
  const isAuthenticated = useSelector(state => state.auth.isAuthenticated)

  const removeFromCart = (id) => {
    dispatch(removeItem(id))
  }

  const changeQuantity = (id, quantity) => {
    if (quantity < 1) return
    dispatch(updateQuantity({ id, quantity }))
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      // Если не авторизован — кидаем на логин, а потом вернем в корзину
      navigate('/login', { state: { from: location } })
    } else {
      navigate('/checkout')
    }
  }

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('cart.title')}</h1>
      <p className={pageStyles.subtitle}>
        {items.length === 0 ? t('cart.empty') : `${totalCount} ${t('cart.itemsCount')} · ${totalPrice} ${t('units.rub')}`}
      </p>

      {items.length === 0 ? (
        <div className={styles.emptyCart}>
          <span className={styles.emptyEmoji}>🛒</span>
          <p>{t('cart.empty')}</p>
          <button onClick={() => navigate('/catalog')} className={styles.emptyBtn}>
            {t('cart.emptyBtn')}
          </button>
        </div>
      ) : (
        <>
          <div className={styles.cartList}>
      {items.map((item) => (
        <div 
          key={item.id} 
          className={styles.cartItem}
          onClick={() => {
            if (item.type === 'set' && item.set_id) {
              navigate(`/sets/${item.set_id}`)
            } else if (item.type === 'custom' && item.recipe_id) {
              navigate(`/bowl/${item.recipe_id}`)
            }
          }}
          style={{ cursor: 'pointer' }}
        >
          <span className={styles.itemEmoji}>{item.emoji || (item.type === 'custom' ? '🥗' : '🍱')}</span>
          <div className={styles.itemInfo}>
            <div className={styles.itemHeader}>
              <span className={styles.itemName}>{item.name}</span>
              {item.type === 'custom' && (
                <span className={styles.badgeCustom}>{t('cart.customBowl')}</span>
              )}
            </div>
            <span className={styles.itemPrice}>{item.price} {t('units.rub')}</span>
            
            {typeof item.ingredients === 'string' && item.ingredients.trim() && item.ingredients.replace(/[, ]/g, '') && (
              <span className={styles.itemIngredients}>{item.ingredients}</span>
            )}
          </div>
          <div className={styles.itemActions}>
            <button
              onClick={(e) => {
                e.stopPropagation()
                changeQuantity(item.id, item.quantity - 1)
              }}
              className={styles.qtyBtn}
            >
              −
            </button>
            <span className={styles.qtyCount}>{item.quantity}</span>
            <button
              onClick={(e) => {
                e.stopPropagation()
                changeQuantity(item.id, item.quantity + 1)
              }}
              className={styles.qtyBtn}
            >
              +
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                removeFromCart(item.id)
              }}
              className={styles.removeBtn}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
          </div>

          <div className={styles.cartSummary}>
            <div className={styles.summaryRow}>
              <span>{t('cart.total')}</span>
              <span className={styles.summaryTotal}>{totalPrice} {t('units.rub')}</span>
            </div>
            <button
              className={styles.checkoutBtn}
              onClick={handleCheckout}
            >
              {t('cart.checkout')}
            </button>
          </div>
        </>
      )}
    </div>
  )
}