import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// The Cognito SDK's Buffer dependency expects Node's global identifier.
const browserDefines = { global: 'globalThis' }

function customerApiProxy(mode: string) {
  const target = loadEnv(mode, '.', 'CUSTOMER_API_PROXY_TARGET').CUSTOMER_API_PROXY_TARGET?.trim()
  if (!target) return undefined

  return {
    '^/customer-api(?:/|$)': {
      target,
      changeOrigin: true,
      rewrite: (path: string) => path.replace(/^\/customer-api(?=\/|$)/, ''),
    },
  }
}

export default defineConfig(({ mode }) => ({
  define: browserDefines,
  optimizeDeps: { rolldownOptions: { transform: { define: browserDefines } } },
  resolve: { tsconfigPaths: true },
  server: { proxy: customerApiProxy(mode) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      injectRegister: 'script-defer',
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{html,js,css,png,svg,webp}'],
      },
      manifest: {
        id: './',
        name: '당보유',
        short_name: '당보유',
        lang: 'ko',
        description: '당보유 모바일 웹',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#0b0c0c',
        background_color: '#0b0c0c',
        icons: [
          { src: 'icons/app-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/app-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icons/app-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
}))
