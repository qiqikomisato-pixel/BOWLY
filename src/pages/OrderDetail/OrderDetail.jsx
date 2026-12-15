import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useGetOrderByIdQuery } from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './OrderDetail.module.css'
import NotFound from '../NotFound/NotFound'

const getStatusInfo = (status, t) => {
  const map = {
    pending: { label: t('order.status.pending'), color: '#f39c12' },
    preparing: { label: t('order.status.preparing'), color: '#3498db' },
    cooking: { label: t('order.status.preparing'), color: '#3498db' },
    delivering: { label: t('order.status.delivering'), color: '#9b59b6' },
    delivered: { label: t('order.status.delivered'), color: '#2ecc71' },
    cancelled: { label: t('order.status.cancelled'), color: '#e74c3c' },
  }
  return map[status] || { label: status, color: '#7f8c8d' }
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const lang = i18n.language === 'en' ? 'en' : 'ru'

  const { data: order, isLoading, isError } = useGetOrderByIdQuery(id)

  if (isLoading) return <div className={pageStyles.container}>{t('common.loading')}</div>
  
  if (isError || !order) {
    return <NotFound />
  }

  const statusInfo = getStatusInfo(order.status, t)

  return (
    <div className={pageStyles.container}>
      <div className={styles.backWrap}>
        <button onClick={() => navigate('/profile?tab=orders')} className={styles.backBtn}>
          ← {t('common.back')}
        </button>
      </div>

      <div className={styles.orderCard}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>{t('order.title')} #{order.id}</h1>
            <p className={styles.date}>
              {new Date(order.created_at).toLocaleDateString('ru-RU', { 
                day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' 
              })}
            </p>
          </div>
          <span className={styles.status} style={{ backgroundColor: statusInfo.color + '20', color: statusInfo.color }}>
            {statusInfo.label}
          </span>
        </div>

        <div className={styles.section}>
          <h3>{t('order.deliveryInfo')}</h3>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.label}>{t('checkout.address')}</span>
              <span className={styles.value}>{order.delivery_address}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.label}>{t('checkout.date')} & {t('checkout.time')}</span>
              <span className={styles.value}>
                {new Date(order.delivery_date).toLocaleDateString('ru-RU')} {order.delivery_time}
              </span>
            </div>
            {order.comment && (
              <div className={styles.infoItem}>
                <span className={styles.label}>{t('checkout.comment')}</span>
                <span className={styles.value}>{order.comment}</span>
              </div>
            )}
          </div>
        </div>

        <div className={styles.section}>
          <h3>{t('order.items')}</h3>
          <div className={styles.itemsList}>
            {order.items.map((item, index) => {
              const linkTo = item.set_id 
                ? `/sets/${item.set_id}` 
                : item.recipe_id 
                ? `/bowl/${item.recipe_id}` 
                : null;
              
              const ingredients = item.ingredients_snapshot || [];

              const ItemContent = (
                <div className={styles.itemFull}>
                  <div className={styles.itemHeader}>
                    <div className={styles.itemInfo}>
                      <span className={styles.itemEmoji}>{item.type === 'custom' ? '🥗' : '🍱'}</span>
                      <div className={styles.itemDetails}>
                        <span className={styles.itemName}>
                          {item.name || (item.type === 'custom' ? t('cart.customBowl') : t('sets.title'))}
                        </span>
                        <span className={styles.itemQty}>x{item.quantity}</span>
                      </div>
                    </div>
                    <span className={styles.itemPrice}>{item.price * item.quantity} {t('units.rub')}</span>
                  </div>

                  {ingredients.length > 0 && (
                    <div className={styles.ingredientsList}>
                      {ingredients.map((ing, i) => (
                        <span key={i} className={styles.ingredientTag}>
                          {ing.emoji || '•'} {ing[`name_${lang}`] || ing.name_ru || ing.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );

              if (linkTo) {
                const linkState = item.recipe_id 
                  ? { from: 'order', orderId: order.id } 
                  : { from: 'set', setId: item.set_id };
                
                return (
                  <Link to={linkTo} state={linkState} key={index} className={styles.orderItemLink}>
                    {ItemContent}
                  </Link>
                );
              }

              return (
                <div key={index} className={styles.orderItem}>
                  {ItemContent}
                </div>
              );
            })}
          </div>
        </div>

        <div className={styles.totalSection}>
          <span className={styles.totalLabel}>{t('cart.total')}</span>
          <span className={styles.totalPrice}>{order.total_price} {t('units.rub')}</span>
        </div>
      </div>
    </div>
  )
}