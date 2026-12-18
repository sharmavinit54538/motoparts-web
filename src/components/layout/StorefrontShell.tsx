import { Header } from './Header'
import { Footer } from './Footer'
import { CartDrawer } from '@/components/cart/CartDrawer'
import { MobileBottomNav } from './MobileBottomNav'
import { StoreBootstrap } from './StoreBootstrap'
import { getAllCategories, getStoreSettings } from '@/lib/catalog-server'

export function StorefrontShell({ children }: { children: React.ReactNode }) {
  const categories = getAllCategories()
  const settings = getStoreSettings()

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
