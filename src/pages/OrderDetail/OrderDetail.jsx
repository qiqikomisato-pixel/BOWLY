import { useParams, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useGetOrderByIdQuery } from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './OrderDetail.module.css'
import NotFound from '../NotFound/NotFound'
// Вспомогательная функция для статусов
const getStatusInfo = (status, t) => {
  const map = {
    pending: { label: t('order.status.pending'), color: '#f39c12' },
    preparing: { label: t('order.status.preparing'), color: '#3498db' },
    delivering: { label: t('order.status.delivering'), color: '#9b59b6' },
    delivered: { label: t('order.status.delivered'), color: '#2ecc71' },
    cancelled: { label: t('order.status.cancelled'), color: '#e74c3c' },
  }
  return map[status] || { label: status, color: '#7f8c8d' }
}

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const { data: order, isLoading, isError } = useGetOrderByIdQuery(id)

  if (isLoading) return <div className={pageStyles.container}>{t('common.loading')}</div>
  
  if (isError || !order) {
    return <NotFound />
  }

  const statusInfo = getStatusInfo(order.status, t)
    if (order) {
    console.log('📦 ДАННЫЕ ЗАКАЗА:', order)
  }

  return (
    <div className={pageStyles.container}>
      <div className={styles.backWrap}>
        <button onClick={() => navigate('/profile?tab=orders')} className={styles.backBtn}>
          ← {t('common.back')}
        </button>
      </div>

      <div className={styles.orderCard}>
        {/* Шапка заказа */}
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

        {/* Информация о доставке */}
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

        {/* Состав заказа */}
        <div className={styles.section}>
          <h3>{t('order.items')}</h3>
          <div className={styles.itemsList}>
            {order.items.map((item, index) => {
              // Определяем, куда вести клик: на страницу сета или кастомного боула
              const linkTo = item.set_id 
                ? `/sets/${item.set_id}` 
                : item.recipe_id 
                ? `/bowl/${item.recipe_id}` 
                : null;
            
              // Контент карточки товара
              const ItemContent = (
                <>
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
                </>
              );
          
              // Если есть ссылка — оборачиваем в Link, иначе оставляем обычным div
              if (linkTo) {
                return (
                  <Link to={linkTo} key={index} className={styles.orderItemLink}>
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

        {/* Итого */}
        <div className={styles.totalSection}>
          <span className={styles.totalLabel}>{t('cart.total')}</span>
          <span className={styles.totalPrice}>{order.total_price} {t('units.rub')}</span>
        </div>
      </div>
    </div>
  )
}