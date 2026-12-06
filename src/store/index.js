import { configureStore } from '@reduxjs/toolkit'
import cartReducer from './slices/cartSlice'
import authReducer from './slices/authSlice'
import constructorReducer from './slices/constructorSlice'
import { api } from '../api/api'

export const store = configureStore({
  reducer: {
    cart: cartReducer,
    auth: authReducer,
    constructorState: constructorReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
})