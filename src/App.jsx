import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home/Home'
import Sets from './pages/Sets/Sets'
import SetDetail from './pages/SetDetail/SetDetail'
import Catalog from './pages/Catalog/Catalog'
import MyBowl from './pages/MyBowl/MyBowl'
import Cart from './pages/Cart/Cart'
import Login from './pages/Auth/Login'
import Register from './pages/Auth/Register'
import Profile from './pages/Profile/Profile'
import Checkout from './pages/Checkout/Checkout'
import Admin from './pages/Admin/Admin'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          
          {/* Публичные страницы */}
          <Route index element={<Home />} />
          <Route path="sets" element={<Sets />} />
          <Route path="sets/:id" element={<SetDetail />} /> 
          <Route path="catalog" element={<Catalog />} />
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="cart" element={<Cart />} />
          
          {/* Приватные страницы (только для авторизованных) */}
          <Route path="my-bowl" element={
            <ProtectedRoute>
              <MyBowl />
            </ProtectedRoute>
          } />
          
          <Route path="profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          
          <Route path="checkout" element={
            <ProtectedRoute>
              <Checkout />
            </ProtectedRoute>
          } />
          
          {/* Админка — только для роли admin */}
          <Route path="admin" element={
            <ProtectedRoute requireAdmin>
              <Admin />
            </ProtectedRoute>
          } />
          
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App