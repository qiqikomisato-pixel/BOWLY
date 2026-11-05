import { Outlet } from 'react-router-dom'
import Header from '../Header/Header'
import Footer from '../Footer/Footer'
import styles from './Layout.module.css'

export default function Layout() {
  return (
    <div className={styles.app}>
      <Header />
      
      <main className={styles.main}>
        <Outlet /> {/* Сюда будут вставляться страницы (Home, Cart и т.д.) */}
      </main>
      
      <Footer />
    </div>
  )
}