import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import {
  useGetMeQuery,
  useAdminGetOrdersQuery,
  useAdminChangeOrderStatusMutation,
  useAdminGetUsersQuery,
  useAdminDeleteSetMutation,
  useAdminGetSetsQuery,
  useAdminDeleteUserMutation,
} from '../../api/api'
import pageStyles from '../../styles/page.module.css'
import styles from './Admin.module.css'

export default function Admin() {
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const [activeTab, setActiveTab] = useState('orders')

  // Проверяем текущего пользователя
  const { data: currentUser, isLoading: userLoading } = useGetMeQuery()

  // Админские запросы
  const { data: orders = [], isLoading: ordersLoading } = useAdminGetOrdersQuery()
  const { data: users = [], isLoading: usersLoading } = useAdminGetUsersQuery()
  const { data: sets = [], isLoading: setsLoading } = useAdminGetSetsQuery()
  // Мутации
  const [changeOrderStatus] = useAdminChangeOrderStatusMutation()
  const [deleteSet] = useAdminDeleteSetMutation()
  const [deleteUser] = useAdminDeleteUserMutation()
  // Если пользователь не админ — редирект
  if (!userLoading && (!currentUser || currentUser.role?.toUpperCase() !== 'ADMIN')) {
    navigate('/')
    return null
  }

  if (userLoading) {
    return (
      <div className={pageStyles.container}>
        <p>{t('profile.loading')}</p>
      </div>
    )
  }

  // --- ОБРАБОТЧИКИ ---

  const handleChangeStatus = async (orderId, newStatus) => {
    try {
      await changeOrderStatus({ orderId, status: newStatus }).unwrap()
    } catch (err) {
      console.error('Failed to change order status:', err)
    }
  }

  const handleDeleteSet = async (setId, setName) => {
    if (!window.confirm(`${t('admin.confirmDelete')} "${setName}"?`)) return
    try {
      await deleteSet(setId).unwrap()
    } catch (err) {
      console.error('Failed to delete set:', err)
    }
  }
  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`${t('admin.confirmDelete')} "${userName}"?`)) return
    try {
      await deleteUser(userId).unwrap()
    } catch (err) {
      if (err?.status === 400) {
        alert(t('admin.users.cannotDeleteSelf'))
      } else {
        console.error('Failed to delete user:', err)
      }
    }
  }
  const getStatusClass = (status) => {
    const map = {
      delivered: styles.statusDelivered,
      cooking: styles.statusCooking,
      delivering: styles.statusDelivering,
      pending: styles.statusPending,
      cancelled: styles.statusCancelled,
    }
    return map[status] || styles.statusPending
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className={pageStyles.container}>
      <h1 className={pageStyles.title}>{t('admin.title')}</h1>
      <p className={pageStyles.subtitle}>{t('admin.subtitle')}</p>

      <div className={styles.adminTabs}>
        <button
          className={`${styles.adminTab} ${activeTab === 'orders' ? styles.activeAdminTab : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          {t('admin.tabs.orders')}
        </button>
        <button
          className={`${styles.adminTab} ${activeTab === 'products' ? styles.activeAdminTab : ''}`}
          onClick={() => setActiveTab('products')}
        >
          {t('admin.tabs.products')}
        </button>
        <button
          className={`${styles.adminTab} ${activeTab === 'users' ? styles.activeAdminTab : ''}`}
          onClick={() => setActiveTab('users')}
        >
          {t('admin.tabs.users')}
        </button>
      </div>

      <div className={styles.adminContent}>
        {/* ===== ЗАКАЗЫ ===== */}
        {activeTab === 'orders' && (
          <div>
            <div className={styles.adminHeader}>
              <h2>{t('admin.orders.title')}</h2>
              <span className={styles.countBadge}>{orders.length}</span>
            </div>

            {ordersLoading ? (
              <p className={styles.loading}>{t('profile.loading')}</p>
            ) : orders.length === 0 ? (
              <p className={styles.emptyText}>{t('admin.orders.empty')}</p>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>{t('admin.orders.user')}</th>
                      <th>{t('admin.orders.items')}</th>
                      <th>{t('admin.orders.total')}</th>
                      <th>{t('admin.orders.date')}</th>
                      <th>{t('admin.orders.status')}</th>
                      <th>{t('admin.orders.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map(order => (
                      <tr key={order.id}>
                        <td>#{order.id}</td>
                        <td>{order.user?.name || order.user?.email || '-'}</td>
                        <td>{order.items?.length || 0}</td>
                        <td>{order.total_price} {t('units.rub')}</td>
                        <td>{formatDate(order.created_at)}</td>
                        <td>
                          <span className={`${styles.statusBadge} ${getStatusClass(order.status)}`}>
                            {t(`profile.statuses.${order.status}`)}
                          </span>
                        </td>
                        <td>
                          <select
                            value={order.status}
                            onChange={(e) => handleChangeStatus(order.id, e.target.value)}
                            className={styles.statusSelect}
                          >
                            <option value="pending">{t('profile.statuses.pending')}</option>
                            <option value="cooking">{t('profile.statuses.cooking')}</option>
                            <option value="delivering">{t('profile.statuses.delivering')}</option>
                            <option value="delivered">{t('profile.statuses.delivered')}</option>
                            <option value="cancelled">{t('profile.statuses.cancelled')}</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ===== ТОВАРЫ (СЕТЫ) ===== */}
        {activeTab === 'products' && (
          <div>
            <div className={styles.adminHeader}>
              <h2>{t('admin.products.title')}</h2>
              <span className={styles.countBadge}>{sets.length}</span>
            </div>

            {setsLoading ? (
              <p className={styles.loading}>{t('profile.loading')}</p>
            ) : sets.length === 0 ? (
              <p className={styles.emptyText}>{t('admin.products.empty')}</p>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>{t('admin.products.name')}</th>
                      <th>{t('admin.products.category')}</th>
                      <th>{t('admin.products.price')}</th>
                      <th>{t('admin.products.calories')}</th>
                      <th>{t('admin.products.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sets.map(set => (
                      <tr key={set.id}>
                        <td>#{set.id}</td>
                        <td>{set.name}</td>
                        <td>{set.category || '-'}</td>
                        <td>{set.price} {t('units.rub')}</td>
                        <td>{set.calories || '-'} {t('units.kcal')}</td>
                        <td>
                          <button
                            className={styles.deleteBtn}
                            onClick={() => handleDeleteSet(set.id, set.name)}
                            title={t('admin.products.delete')}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ===== ПОЛЬЗОВАТЕЛИ ===== */}
        {activeTab === 'users' && (
          <div>
            <div className={styles.adminHeader}>
              <h2>{t('admin.users.title')}</h2>
              <span className={styles.countBadge}>{users.length}</span>
            </div>

            {usersLoading ? (
              <p className={styles.loading}>{t('profile.loading')}</p>
            ) : users.length === 0 ? (
              <p className={styles.emptyText}>{t('admin.users.empty')}</p>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.adminTable}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>{t('admin.users.name')}</th>
                      <th>{t('admin.users.email')}</th>
                      <th>{t('admin.users.role')}</th>
                      {/* <th>{t('admin.users.registered')}</th> */}
                      <th>{t('admin.users.status')}</th>
                      <th>{t('admin.users.actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id}>
                        <td>#{user.id}</td>
                        <td>{user.name || '-'}</td>
                        <td>{user.email}</td>
                        <td>
                          <span className={`${styles.roleBadge} ${user.role?.toUpperCase() === 'ADMIN' ? styles.roleAdmin : styles.roleUser}`}>
                            {user.role === 'admin' || user.role === 'ADMIN' ? t('admin.users.roleAdmin') : t('admin.users.roleUser')}
                          </span>
                        </td>
                        <td>-</td>
                        {/* <td>{formatDate(user.created_at)}</td> */}
                        <td>
                          <span className={user.is_active ? styles.activeYes : styles.activeNo}>
                            {user.is_active ? t('admin.users.active') : t('admin.users.inactive')}
                          </span>
                        </td>
                        <td>
                          <button
                            className={styles.deleteBtn}
                            onClick={() => handleDeleteUser(user.id, user.name || user.email)}
                            title={t('admin.users.delete')}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}