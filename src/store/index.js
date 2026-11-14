import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './slices/cartSlice'
import authReducer from './slices/authSlice'
import constructorReducer from './slices/constructorSlice'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    auth: authReducer,
    constructor: constructorReducer,
  },
})