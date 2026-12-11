import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      injectRegister: 'script-defer',
      workbox: {
        clientsClaim: true,
        globPatterns: ['**/*.{html,js,css,png,svg}'],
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
        theme_color: '#117454',
        background_color: '#f4f8f5',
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
})
