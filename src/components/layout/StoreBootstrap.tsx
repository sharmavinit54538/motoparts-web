'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { useCartStore } from '@/store/useCartStore'
import { useGarageStore } from '@/store/useGarageStore'
import { useWishlistStore } from '@/store/useWishlistStore'
import { useMetaStore } from '@/store/useMetaStore'

export function StoreBootstrap() {
  const refreshAuth = useAuthStore((s) => s.refreshAuth)
  const fetchCart = useCartStore((s) => s.fetchCart)
  const fetchGarage = useGarageStore((s) => s.fetchGarage)
  const fetchWishlist = useWishlistStore((s) => s.fetchWishlist)
  const fetchMeta = useMetaStore((s) => s.fetchMeta)

  useEffect(() => {
    void Promise.all([refreshAuth(), fetchCart(), fetchGarage(), fetchWishlist(), fetchMeta()])
  }, [refreshAuth, fetchCart, fetchGarage, fetchWishlist, fetchMeta])

  return null
}
