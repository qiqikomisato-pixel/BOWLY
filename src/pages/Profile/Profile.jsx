import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import pageStyles from '../../styles/page.module.css'
import styles from './Profile.module.css'

export default function Profile() {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState('data')

  // Берём пользователя из Redux — там он уже есть после логина
  const user = useSelector(state => state.auth.user)

  // Временный mock для заказов/рецептов — заменим, когда сделаем Orders API
  const orders = [
    { id: 1, date: '10.08.2026', total: 870, status: 'delivered', items: 2 },
    { id: 2, date: '05.08.2026', total: 450, status: 'cooking', items: 1 },
    { id: 3, date: '28.07.2026', total: 1340, status: 'delivered', items: 3 },
  ]

  const recipes = [
    { id: 1, name: t('profile.mockRecipes.love'), ingredients: t('profile.mockRecipes.loveIng'), date: '12.08.2026' },
    { id: 2, name: t('profile.mockRecipes.spicy'), ingredients: t('profile.mockRecipes.spicyIng'), date: '08.08.2026' },
  ]

  // Статус храним как КЛЮЧ ('delivered'), а переводим в рантайме —
  // иначе при смене языка map-классы перестанут находиться
  const getStatusClass = (statusKey) => {
    const map = {
      delivered: styles.statusDelivered,
      cooking: styles.statusCooking,
      delivering: styles.statusDelivering,
      pending: styles.statusPending,
    }
    return map[statusKey] || styles.statusPending
  }

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('profile.title')}</h1>
      <p className={pageStyles.subtitle}>{t('profile.subtitle')}</p>

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'data' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('data')}
        >
          {t('profile.tabs.data')}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'orders' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          {t('profile.tabs.orders')}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'recipes' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('recipes')}
        >
          {t('profile.tabs.recipes')}
        </button>
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'data' && (
          <div className={styles.dataTab}>
            <div className={styles.field}>
              <label>{t('profile.name')}</label>
              <input type="text" value={user?.name || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>{t('profile.email')}</label>
              <input type="email" value={user?.email || ''} readOnly />
            </div>
            <div className={styles.field}>
              <label>{t('profile.phone')}</label>
              <input type="tel" value={user?.phone || t('profile.notFilled')} readOnly />
            </div>
            <div className={styles.field}>
              <label>{t('profile.address')}</label>
              <input type="text" value={user?.address || t('profile.notFilled')} readOnly />
            </div>
            <div className={styles.field}>
              <label>{t('profile.role')}</label>
              <input type="text" value={user?.role || ''} readOnly />
            </div>
            <button className={styles.editBtn}>{t('profile.edit')}</button>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className={styles.ordersTab}>
            {orders.length === 0 ? (
              <p className={styles.emptyText}>{t('profile.noOrders')}</p>
            ) : (
              orders.map(order => (
                <div key={order.id} className={styles.orderCard}>
                  <div className={styles.orderHeader}>
                    <span className={styles.orderId}>{t('profile.order')}{order.id}</span>
                    <span className={styles.orderDate}>{order.date}</span>
                  </div>
                  <div className={styles.orderDetails}>
                    <span>{order.items} {t('profile.itemsCount')}</span>
                    <span className={styles.orderTotal}>{order.total} {t('units.rub')}</span>
                  </div>
                  <span className={`${styles.orderStatus} ${getStatusClass(order.status)}`}>
                    {t(`profile.statuses.${order.status}`)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'recipes' && (
          <div className={styles.recipesTab}>
            {recipes.length === 0 ? (
              <p className={styles.emptyText}>{t('profile.noRecipes')}</p>
            ) : (
              recipes.map(recipe => (
                <div key={recipe.id} className={styles.recipeCard}>
                  <h3 className={styles.recipeName}>{recipe.name}</h3>
                  <p className={styles.recipeIngredients}>{recipe.ingredients}</p>
                  <span className={styles.recipeDate}>{recipe.date}</span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}