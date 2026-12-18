import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js'

const rawApiOrigin = (
  process.env.API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://127.0.0.1:8000'
).replace(/\/+$/, '')

// Avoid Windows Node IPv6 ::1 2s timeout when Uvicorn binds 127.0.0.1
const apiOrigin = rawApiOrigin.replace('://localhost:8000', '://127.0.0.1:8000')

/** @type {(phase: string) => import('next').NextConfig} */
const nextConfig = (phase) => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  compress: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8000',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
        port: '8000',
      },
    ],
    formats: ['image/avif', 'image/webp'],
  },
  async rewrites() {
    return [
      {
        source: '/storage/:path*',
        destination: `${apiOrigin}/storage/:path*`,
      },
      {
        source: '/images/products/:path*',
        destination: `${apiOrigin}/images/products/:path*`,
      },
    ]
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      const externals = Array.isArray(config.externals) ? config.externals : [config.externals].filter(Boolean)
      externals.push({ 'node:sqlite': 'commonjs node:sqlite' })
      config.externals = externals
    }
    return config
  },
})

export default nextConfig
