'use client'

import { useEffect, useRef } from 'react'
import { Provider } from 'react-redux'
import { readStoredAuth } from '@/lib/api/httpClient'
import { AppStore, makeStore } from './store'
import { hydrateAuthFromCache, hydrateAuthThunk } from './slices/authSlice'
import { fetchCartThunk } from './slices/cartSlice'
import { fetchGarageThunk } from './slices/garageSlice'
import { fetchWishlistThunk } from './slices/wishlistSlice'
import { hydrateSearchPreferences } from './slices/catalogSlice'
import { fetchMetaThunk } from './slices/storefrontSlice'
import { fetchNotificationsThunk } from './slices/notificationsSlice'

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore>()
  if (!storeRef.current) {
    storeRef.current = makeStore()
  }

  useEffect(() => {
    const store = storeRef.current
    if (!store) return

    // Synchronous cache hydration for instant first-frame UI (no auth/search flash)
    store.dispatch(hydrateSearchPreferences())
    store.dispatch(hydrateAuthFromCache())

    const cachedAuth = readStoredAuth()
    const isLoggedIn = Boolean(cachedAuth?.accessToken || cachedAuth?.refreshToken)
    const isCustomer = cachedAuth?.user?.role === 'customer'

    // Parallel non-blocking hydration (zero sequential request waterfall)
    void store.dispatch(fetchMetaThunk())
    void store.dispatch(fetchCartThunk())
    void store.dispatch(fetchGarageThunk())
    void store.dispatch(fetchWishlistThunk())

    if (isLoggedIn) {
      void store.dispatch(hydrateAuthThunk()).then((action) => {
        const payload = action.payload as { user?: { role?: string } | null } | undefined
        if (payload?.user?.role === 'customer' && !isCustomer) {
          void Promise.all([
            store.dispatch(fetchGarageThunk()),
            store.dispatch(fetchWishlistThunk()),
          ])
        }
      })
      void store.dispatch(fetchNotificationsThunk({ limit: 10 }))
    }
  }, [])

  return <Provider store={storeRef.current}>{children}</Provider>
}
