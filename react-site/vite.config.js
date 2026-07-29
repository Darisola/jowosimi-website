import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        secure: false
      },
      '/login.html': { target: 'http://localhost:3000', changeOrigin: true, secure: false },
      '/admin.html': { target: 'http://localhost:3000', changeOrigin: true, secure: false },
      '/admin': { target: 'http://localhost:3000', changeOrigin: true, secure: false },
      '/style.css': { target: 'http://localhost:3000', changeOrigin: true, secure: false },
      '/script.js': { target: 'http://localhost:3000', changeOrigin: true, secure: false }
    }
  }
})
