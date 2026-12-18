import type { Metadata } from 'next'
import { Barlow_Condensed, Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import { ReduxProvider } from '@/redux/ReduxProvider'
import './globals.css'

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-barlow',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'MOTOPARTS — Premium Motorcycle Spare Parts & Accessories',
  description:
    'India’s trusted destination for genuine OEM & performance motorcycle spare parts. Shop by bike, OEM part number, or category.',
  icons: {
    icon: '/icon.svg',
    shortcut: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${barlow.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-light text-text-primary font-body antialiased selection:bg-primary/20 selection:text-primary">
        <ReduxProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </ReduxProvider>
      </body>
    </html>
  )
}
