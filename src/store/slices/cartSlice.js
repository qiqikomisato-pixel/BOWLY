import { createSlice } from '@reduxjs/toolkit'

const loadCart = () => {
  try {
    const saved = localStorage.getItem('cart')
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.log('Ошибка загрузки корзины')
  }
  return { items: [], totalCount: 0, totalPrice: 0 }
}

const initialState = loadCart()

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addItem: (state, action) => {
      const newItem = action.payload
      const existing = state.items.find(item => item.id === newItem.id)
      
      if (existing) {
        // Тот же товар (по id) — увеличиваем количество
        existing.quantity += newItem.quantity || 1
      } else {
        // Проверяем, есть ли уже товар с таким же названием
        const sameNameItems = state.items.filter(item => item.name === newItem.name)
        
        let finalItem = { ...newItem, quantity: newItem.quantity || 1 }
        
        if (sameNameItems.length > 0) {
          // Добавляем суффикс (2), (3) и т.д.
          finalItem.name = `${newItem.name} (${sameNameItems.length + 1})`
        }
        
        state.items.push(finalItem)
      }
      
      state.totalCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.totalPrice = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      
      localStorage.setItem('cart', JSON.stringify(state))
    },
    removeItem: (state, action) => {
      state.items = state.items.filter(item => item.id !== action.payload)
      state.totalCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
      state.totalPrice = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      
      localStorage.setItem('cart', JSON.stringify(state))
    },
    updateQuantity: (state, action) => {
      const { id, quantity } = action.payload
      const item = state.items.find(item => item.id === id)
      if (item) {
        item.quantity = quantity
        state.totalCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
        state.totalPrice = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
        
        localStorage.setItem('cart', JSON.stringify(state))
      }
    },
    clearCart: (state) => {
      state.items = []
      state.totalCount = 0
      state.totalPrice = 0
      
      localStorage.setItem('cart', JSON.stringify(state))
    },
  },
})

export const { addItem, removeItem, updateQuantity, clearCart } = cartSlice.actions
export default cartSlice.reducer