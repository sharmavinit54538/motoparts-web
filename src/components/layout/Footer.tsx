import Link from 'next/link'
import { ShieldCheck, Truck, Headphones, RotateCcw } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-dark text-white border-t border-dark-tertiary pb-16 lg:pb-0">
      {/* Trust Strip */}
      <div className="border-b border-dark-tertiary bg-dark-secondary">
        <div className="container-main grid grid-cols-2 gap-4 py-6 md:grid-cols-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold">100% Genuine Parts</p>
              <p className="text-xs text-text-secondary">OEM &amp; Certified Brands</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-7 w-7 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold">Pan-India Express</p>
              <p className="text-xs text-text-secondary">Free shipping above ₹1,999</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="h-7 w-7 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold">Easy 10-Day Returns</p>
              <p className="text-xs text-text-secondary">Hassle-free fitment guarantee</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Headphones className="h-7 w-7 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-semibold">Expert Fitment Help</p>
              <p className="text-xs text-text-secondary">Mon–Sat, 9 AM – 8 PM IST</p>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-column Footer */}
      <div className="container-main grid grid-cols-1 gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-button bg-primary font-heading text-lg font-extrabold text-white">
              M
            </div>
            <span className="font-heading text-xl font-extrabold tracking-wider">
              MOTO<span className="text-primary">PARTS</span>
            </span>
          </Link>
          <p className="mt-3 text-sm text-text-secondary leading-relaxed">
            Built for every ride. India’s premier digital commerce platform for genuine motorcycle spare parts, OEM components, and performance upgrades.
          </p>
        </div>

        <div>
          <h4 className="font-heading text-base font-bold uppercase tracking-wider text-white">
            Shop
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-text-secondary">
            <li><Link href="/shop" className="hover:text-primary transition">All Spare Parts</Link></li>
            <li><Link href="/shop-by-bike" className="hover:text-primary transition">Shop by Bike</Link></li>
            <li><Link href="/parts-explorer" className="hover:text-primary transition">Interactive Parts Explorer</Link></li>
            <li><Link href="/brands" className="hover:text-primary transition">Popular Brands</Link></li>
            <li><Link href="/offers" className="hover:text-primary transition">Deals &amp; Offers</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-base font-bold uppercase tracking-wider text-white">
            Customer Care
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-text-secondary">
            <li><Link href="/account/orders" className="hover:text-primary transition">Track Your Order</Link></li>
            <li><Link href="/garage" className="hover:text-primary transition">My Garage</Link></li>
            <li><Link href="/account/returns" className="hover:text-primary transition">Returns &amp; Refunds</Link></li>
            <li><Link href="/support" className="hover:text-primary transition">Help Center &amp; Support</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-heading text-base font-bold uppercase tracking-wider text-white">
            Company
          </h4>
          <ul className="mt-3 space-y-2 text-sm text-text-secondary">
            <li><Link href="/about" className="hover:text-primary transition">About MOTOPARTS</Link></li>
            <li><Link href="/contact" className="hover:text-primary transition">Contact Us</Link></li>
            <li><Link href="/admin" className="hover:text-primary transition">Admin Dashboard</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-dark-tertiary py-5 text-center text-xs text-text-secondary">
        © {new Date().getFullYear()} MOTOPARTS India. All rights reserved. Demo frontend application with simulated data.
      </div>
    </footer>
  )
}
