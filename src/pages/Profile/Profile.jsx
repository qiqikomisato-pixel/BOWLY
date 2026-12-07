import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector, useDispatch } from 'react-redux'
import { 
  useGetRecipesQuery, 
  useGetOrdersQuery, 
  useUpdateProfileMutation,
  useGetMeQuery 
} from '../../api/api'
import { setCredentials } from '../../store/slices/authSlice'
import pageStyles from '../../styles/page.module.css'
import styles from './Profile.module.css'

export default function Profile() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const [activeTab, setActiveTab] = useState('data')

  // Получаем свежие данные пользователя
  const { data: currentUser } = useGetMeQuery()
  
  // Получаем рецепты и заказы (автоматически подставят токен)
  const { data: recipes = [], isLoading: recipesLoading } = useGetRecipesQuery()
  const { data: orders = [], isLoading: ordersLoading } = useGetOrdersQuery()

  // Мутация для обновления профиля
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation()

  // Состояние для редактирования
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({ name: '', phone: '', address: '' })

  // Обновляем форму редактирования, когда приходят данные пользователя
  useEffect(() => {
    if (currentUser) {
      setEditData({
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
      })
    }
  }, [currentUser])

  const handleSaveProfile = async () => {
    try {
      const updatedUser = await updateProfile(editData).unwrap()
      dispatch(setCredentials({ user: updatedUser })) // Обновляем Redux
      setIsEditing(false)
    } catch (err) {
      console.error('Failed to update profile:', err)
    }
  }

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
        {/* ВКЛАДКА: ДАННЫЕ ПОЛЬЗОВАТЕЛЯ */}
        {activeTab === 'data' && (
          <div className={styles.dataTab}>
            <div className={styles.field}>
              <label>{t('profile.name')}</label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={editData.name} 
                  onChange={(e) => setEditData({...editData, name: e.target.value})} 
                />
              ) : (
                <input type="text" value={currentUser?.name || ''} readOnly />
              )}
            </div>
            
            <div className={styles.field}>
              <label>{t('profile.email')}</label>
              <input type="email" value={currentUser?.email || ''} readOnly disabled />
            </div>

            <div className={styles.field}>
              <label>{t('profile.phone')}</label>
              {isEditing ? (
                <input 
                  type="tel" 
                  value={editData.phone} 
                  onChange={(e) => setEditData({...editData, phone: e.target.value})} 
                  placeholder="+7..."
                />
              ) : (
                <input type="tel" value={currentUser?.phone || t('profile.notFilled')} readOnly />
              )}
            </div>

            <div className={styles.field}>
              <label>{t('profile.address')}</label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={editData.address} 
                  onChange={(e) => setEditData({...editData, address: e.target.value})} 
                  placeholder={t('profile.addressPlaceholder')}
                />
              ) : (
                <input type="text" value={currentUser?.address || t('profile.notFilled')} readOnly />
              )}
            </div>

            <div className={styles.field}>
              <label>{t('profile.role')}</label>
              <input type="text" value={currentUser?.role === 'admin' ? t('profile.roleAdmin') : t('profile.roleUser')} readOnly />
            </div>

            <div className={styles.actions}>
              {isEditing ? (
                <>
                  <button className={styles.saveBtn} onClick={handleSaveProfile} disabled={isUpdating}>
                    {isUpdating ? t('profile.saving') : t('profile.save')}
                  </button>
                  <button className={styles.cancelBtn} onClick={() => setIsEditing(false)}>
                    {t('profile.cancel')}
                  </button>
                </>
              ) : (
                <button className={styles.editBtn} onClick={() => setIsEditing(true)}>
                  {t('profile.edit')}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ВКЛАДКА: ЗАКАЗЫ */}
        {activeTab === 'orders' && (
          <div className={styles.ordersTab}>
            {ordersLoading ? (
              <p>{t('profile.loading')}</p>
            ) : orders.length === 0 ? (
              <p className={styles.emptyText}>{t('profile.noOrders')}</p>
            ) : (
              orders.map(order => (
                <div key={order.id} className={styles.orderCard}>
                  <div className={styles.orderHeader}>
                    <span className={styles.orderId}>#{order.id}</span>
                    <span className={styles.orderDate}>{new Date(order.created_at).toLocaleDateString('ru-RU')}</span>
                  </div>
                  <div className={styles.orderDetails}>
                    <span>{order.items.length} {t('profile.itemsCount')}</span>
                    <span className={styles.orderTotal}>{order.total_price} {t('units.rub')}</span>
                  </div>
                  <span className={`${styles.orderStatus} ${getStatusClass(order.status)}`}>
                    {t(`profile.statuses.${order.status}`)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {/* ВКЛАДКА: РЕЦЕПТЫ */}
        {activeTab === 'recipes' && (
          <div className={styles.recipesTab}>
            {recipesLoading ? (
              <p>{t('profile.loading')}</p>
            ) : recipes.length === 0 ? (
              <p className={styles.emptyText}>{t('profile.noRecipes')}</p>
            ) : (
              recipes.map(recipe => (
                <div key={recipe.id} className={styles.recipeCard}>
                  <h3 className={styles.recipeName}>{recipe.name}</h3>
                  <p className={styles.recipeDetails}>
                    {recipe.total_calories} kcal · {recipe.total_price} {t('units.rub')}
                  </p>
                  <span className={styles.recipeDate}>
                    {new Date(recipe.created_at).toLocaleDateString('ru-RU')}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}