import Link from 'next/link'
import { ShieldCheck, Truck, Headphones, RotateCcw, Store, Gift, HelpCircle } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-dark text-white border-t border-dark-tertiary pb-16 lg:pb-0">
      {/* Trust Strip */}
      <div className="border-b border-dark-tertiary bg-dark-secondary">
        <div className="container-main grid grid-cols-2 gap-4 py-5 md:grid-cols-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold">100% Genuine Parts</p>
              <p className="text-[11px] text-text-secondary">OEM &amp; Certified Brands</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold">Pan-India Express</p>
              <p className="text-[11px] text-text-secondary">Free shipping above ₹1,999</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold">Easy 10-Day Returns</p>
              <p className="text-[11px] text-text-secondary">Hassle-free fitment guarantee</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Headphones className="h-6 w-6 shrink-0 text-primary" />
            <div>
              <p className="text-xs font-semibold">Expert Fitment Help</p>
              <p className="text-[11px] text-text-secondary">Mon–Sat, 9 AM – 8 PM IST</p>
            </div>
          </div>
        </div>
      </div>

      {/* Flipkart-Style Multi-column Footer */}
      <div className="container-main grid grid-cols-1 gap-8 py-10 lg:grid-cols-12">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 lg:col-span-7">
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              About
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              <li><Link href="/contact" className="hover:underline">Contact Us</Link></li>
              <li><Link href="/about" className="hover:underline">About Us</Link></li>
              <li><Link href="/brands" className="hover:underline">OEM Brands</Link></li>
              <li><Link href="/parts-explorer" className="hover:underline">Parts Explorer</Link></li>
              <li><Link href="/offers" className="hover:underline">Special Offers</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Categories
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              <li><Link href="/categories/engine-parts" className="hover:underline">Engine Parts</Link></li>
              <li><Link href="/categories/brake-parts" className="hover:underline">Brake Systems</Link></li>
              <li><Link href="/categories/chain-sprocket" className="hover:underline">Chain &amp; Sprockets</Link></li>
              <li><Link href="/categories/lubricants" className="hover:underline">Lubricants &amp; Oils</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Help
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              <li><Link href="/account/orders" className="hover:underline">Track Orders</Link></li>
              <li><Link href="/garage" className="hover:underline">My Garage</Link></li>
              <li><Link href="/account/returns" className="hover:underline">Cancellation &amp; Returns</Link></li>
              <li><Link href="/support" className="hover:underline">FAQ &amp; Fitment Help</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Consumer Policy
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-white/90">
              <li><Link href="/support" className="hover:underline">Return Policy</Link></li>
              <li><Link href="/support" className="hover:underline">Terms Of Use</Link></li>
              <li><Link href="/support" className="hover:underline">Security &amp; Privacy</Link></li>
              <li><Link href="/support" className="hover:underline">Warranty Claims</Link></li>
            </ul>
          </div>
        </div>

        {/* Right Address Columns (Flipkart Style) */}
        <div className="grid grid-cols-1 gap-6 border-t border-dark-tertiary pt-6 sm:grid-cols-2 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Mail Us:
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-white/80">
              MOTOPARTS India Pvt Ltd,<br />
              42, 100 Feet Road, Indiranagar,<br />
              Bengaluru, 560038,<br />
              Karnataka, India
            </p>
          </div>
          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
              Registered Office Address:
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-white/80">
              MOTOPARTS India Pvt Ltd,<br />
              Embassy Tech Village, Outer Ring Road,<br />
              Bengaluru, 560103, Karnataka, India<br />
              Telephone: <span className="text-primary">1800-102-MOTO</span>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-dark-tertiary bg-dark-secondary">
        <div className="container-main flex flex-wrap items-center justify-between gap-4 py-4 text-xs text-white/80">
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/contact" className="inline-flex items-center gap-1.5 hover:text-primary">
              <Store className="h-3.5 w-3.5 text-primary" /> Become a Supplier
            </Link>
            <Link href="/offers" className="inline-flex items-center gap-1.5 hover:text-primary">
              <Gift className="h-3.5 w-3.5 text-primary" /> Rider Offers
            </Link>
            <Link href="/support" className="inline-flex items-center gap-1.5 hover:text-primary">
              <HelpCircle className="h-3.5 w-3.5 text-primary" /> Help Center
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span>© 2026 MOTOPARTS.com</span>
            <span className="text-text-secondary">
              Built &amp; Managed by <strong className="text-primary">EquinoxSphere</strong>
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
