import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,   // ← разрешает сетевой доступ
    port: 5173,
  },
  // НЕТ root: '../' или других путей!
})