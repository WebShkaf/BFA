import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
   base: '/',
  server: {
    host: true,   // ← разрешает сетевой доступ
    port: 5173,
    headers: {
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Opener-Policy': 'same-origin'
    }
  },
  build: {
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.includes('unity')) {
            return 'unity/[name][extname]';
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    }
  },
 resolve: {
    alias: {
      '@': '/src'
    }
  }
  // НЕТ root: '../' или других путей!
});