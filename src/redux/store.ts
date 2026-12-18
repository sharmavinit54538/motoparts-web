import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { baseApi } from './api/baseApi'
import './api'
import authReducer from './slices/authSlice'
import cartReducer from './slices/cartSlice'
import wishlistReducer from './slices/wishlistSlice'
import garageReducer from './slices/garageSlice'
import catalogReducer from './slices/catalogSlice'
import ordersReducer from './slices/ordersSlice'
import notificationsReducer from './slices/notificationsSlice'
import storefrontReducer from './slices/storefrontSlice'
import deliveryReducer from './slices/deliverySlice'
import adminReducer from './slices/adminSlice'

export function makeStore() {
  const store = configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
      cart: cartReducer,
      wishlist: wishlistReducer,
      garage: garageReducer,
      catalog: catalogReducer,
      orders: ordersReducer,
      notifications: notificationsReducer,
      storefront: storefrontReducer,
      delivery: deliveryReducer,
      admin: adminReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: false,
      }).concat(baseApi.middleware),
    devTools: process.env.NODE_ENV !== 'production',
  })
  setupListeners(store.dispatch)
  return store
}

export type AppStore = ReturnType<typeof makeStore>
export type RootState = ReturnType<AppStore['getState']>
export type AppDispatch = AppStore['dispatch']
