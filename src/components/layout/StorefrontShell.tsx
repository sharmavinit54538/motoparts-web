import dynamic from 'next/dynamic'
import { Header } from './Header'
import { Footer } from './Footer'
import { MobileBottomNav } from './MobileBottomNav'
import { StoreBootstrap } from './StoreBootstrap'
import { Category, StoreSettings } from '@/types'

const CartDrawer = dynamic(
  () => import('@/components/cart/CartDrawer').then((m) => m.CartDrawer),
  { ssr: false }
)

export function StorefrontShell({
  children,
  categories,
  settings,
}: {
  children: React.ReactNode
  categories?: Category[]
  settings?: StoreSettings
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreBootstrap />
      <Header categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CartDrawer />
      <MobileBottomNav />
    </div>
  )
}
