'use client'

import { useEffect, useRef } from 'react'
import { Provider } from 'react-redux'
import { AppStore, makeStore } from './store'
import { hydrateAuthThunk } from './slices/authSlice'
import { fetchCartThunk } from './slices/cartSlice'
import { fetchGarageThunk, fetchBikeBrandsThunk } from './slices/garageSlice'
import { fetchWishlistThunk } from './slices/wishlistSlice'
import { hydrateSearchPreferences } from './slices/catalogSlice'
import { fetchMetaThunk } from './slices/storefrontSlice'
import { fetchOrdersThunk } from './slices/ordersSlice'
import { fetchNotificationsThunk } from './slices/notificationsSlice'

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore>()
  if (!storeRef.current) {
    storeRef.current = makeStore()
  }

  useEffect(() => {
    const store = storeRef.current
    if (!store) return

    store.dispatch(hydrateSearchPreferences())
    void store.dispatch(fetchMetaThunk())
    void store.dispatch(fetchBikeBrandsThunk(true))
    void store.dispatch(fetchCartThunk())

    void store.dispatch(hydrateAuthThunk()).then((action) => {
      const payload = action.payload as { user?: { role?: string } | null } | undefined
      if (payload?.user?.role === 'customer') {
        void Promise.all([
          store.dispatch(fetchGarageThunk()),
          store.dispatch(fetchWishlistThunk()),
          store.dispatch(fetchOrdersThunk(undefined)),
          store.dispatch(fetchNotificationsThunk(undefined)),
        ])
      } else {
        void Promise.all([
          store.dispatch(fetchGarageThunk()),
          store.dispatch(fetchWishlistThunk()),
        ])
      }
    })
  }, [])

  return <Provider store={storeRef.current}>{children}</Provider>
}
