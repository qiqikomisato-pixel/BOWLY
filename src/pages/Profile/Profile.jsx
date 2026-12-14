import { useState, useEffect } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSelector, useDispatch } from 'react-redux'
import { 
  useGetRecipesQuery, 
  useGetOrdersQuery, 
  useGetMeQuery,
  useLogoutMutation,
  useUpdateProfileMutation
} from '../../api/api'
import { api } from '../../api/api'
import { setCredentials, clearCredentials } from '../../store/slices/authSlice'
import pageStyles from '../../styles/page.module.css'
import styles from './Profile.module.css'

// Валидация телефона: только цифры, +, -, пробелы; длина 10-15 цифр
const isValidPhone = (phone) => {
  if (!phone) return true // пустой — ок (поле необязательное)
  const cleaned = phone.replace(/[\s-]/g, '')
  return /^\+?\d{10,15}$/.test(cleaned)
}

export default function Profile() {
  const { t } = useTranslation()
  const dispatch = useDispatch()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const getInitialTab = () => {
    if (searchParams.get('tab')) {
      sessionStorage.setItem('profileTab', searchParams.get('tab'))
      return searchParams.get('tab')
    }
    if (location.state?.activeTab) {
      sessionStorage.setItem('profileTab', location.state.activeTab)
      return location.state.activeTab
    }
    return sessionStorage.getItem('profileTab') || 'data'
  }

  const [activeTab, setActiveTab] = useState(getInitialTab)

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    sessionStorage.setItem('profileTab', tab)
  }

  const { data: currentUser } = useGetMeQuery(undefined, {
    refetchOnMountOrArgChange: 30,
  })

  const [logoutMutation] = useLogoutMutation()
  const [updateProfile, { isLoading: isUpdating }] = useUpdateProfileMutation()

  const { data: recipes = [], isLoading: recipesLoading } = useGetRecipesQuery()
  const { data: orders = [], isLoading: ordersLoading } = useGetOrdersQuery()

  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({ name: '', phone: '', address: '' })
  const [phoneError, setPhoneError] = useState('') // <-- ДОБАВЛЕНО

  useEffect(() => {
    if (currentUser) {
      setEditData({
        name: currentUser.name || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
      })
      setPhoneError('')
    }
  }, [currentUser])

  const handleSaveProfile = async () => {
    setPhoneError('')

    // Валидация телефона
    if (editData.phone && !isValidPhone(editData.phone)) {
      setPhoneError(t('profile.invalidPhone'))
      return
    }

    try {
      const updatedUser = await updateProfile(editData).unwrap()
      dispatch(setCredentials({ user: updatedUser }))
      setIsEditing(false)
    } catch (err) {
      console.error('Failed to update profile:', err)
    }
  }

  const handleLogout = async () => {
    try {
      await logoutMutation().unwrap()
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      dispatch(clearCredentials())
      dispatch(api.util.resetApiState())
      sessionStorage.removeItem('profileTab')
      navigate('/login')
    }
  }

  const getStatusClass = (statusKey) => {
    const map = {
      delivered: styles.statusDelivered,
      cooking: styles.statusCooking,
      delivering: styles.statusDelivering,
      pending: styles.statusPending,
      cancelled: styles.statusCancelled, // <-- ДОБАВЛЕНО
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
          onClick={() => handleTabChange('data')}
        >
          {t('profile.tabs.data')}
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'orders' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('orders')}
        >
          {t('profile.tabs.orders')}
        </button>
        <button 
          className={`${styles.tab} ${activeTab === 'recipes' ? styles.activeTab : ''}`}
          onClick={() => handleTabChange('recipes')}
        >
          {t('profile.tabs.recipes')}
        </button>
      </div>

      <div className={styles.tabContent}>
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
                <>
                  <input 
                    type="tel" 
                    value={editData.phone} 
                    onChange={(e) => {
                      setEditData({...editData, phone: e.target.value})
                      setPhoneError('')
                    }} 
                    placeholder="+7..."
                  />
                  {phoneError && <span className={styles.error}>{phoneError}</span>}
                </>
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
              <input 
                type="text" 
                value={
                  currentUser?.role === 'admin' || currentUser?.role === 'ADMIN' 
                    ? t('profile.roleAdmin') 
                    : t('profile.roleUser')
                } 
                readOnly 
              />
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

        {activeTab === 'orders' && (
          <div className={styles.ordersTab}>
            {ordersLoading ? (
              <p>{t('profile.loading')}</p>
            ) : orders.length === 0 ? (
              <p className={styles.emptyText}>{t('profile.noOrders')}</p>
            ) : (
              orders.map(order => (
                <div 
                  key={order.id} 
                  className={styles.orderCard}
                  onClick={() => navigate(`/order/${order.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={styles.orderHeader}>
                    <span className={styles.orderId}>#{order.id}</span>
                    <span className={styles.orderDate}>{new Date(order.created_at).toLocaleDateString('ru-RU')}</span>
                  </div>
                  <div className={styles.orderDetails}>
                    <span>{order.items?.length || 0} {t('profile.itemsCount')}</span>
                    <span className={styles.orderTotal}>{order.total_price} {t('units.rub')}</span>
                  </div>
                  <span className={`${styles.orderStatus} ${getStatusClass(order.status)}`}>
                    {t(`profile.statuses.${order.status}`) || order.status}
                  </span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'recipes' && (
          <div className={styles.recipesTab}>
            {recipesLoading ? (
              <p>{t('profile.loading')}</p>
            ) : recipes.length === 0 ? (
              <p className={styles.emptyText}>{t('profile.noRecipes')}</p>
            ) : (
              recipes.map(recipe => (
                <div 
                  key={recipe.id} 
                  className={styles.recipeCard}
                  onClick={() => navigate(`/bowl/${recipe.id}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <h3 className={styles.recipeName}>{recipe.name}</h3>
                  <p className={styles.recipeDetails}>
                    {recipe.total_calories} {t('units.kcal')} · {recipe.total_price} {t('units.rub')}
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

      <div className={styles.logoutBlock}>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          {t('profile.logout')}
        </button>
      </div>
    </div>
  )
}