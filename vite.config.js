import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// We avoid adding @vitejs/plugin-react as a dependency to keep things simple.
// Instead, we'll rely on default JSX transform supported by Vite with React 17+.
// However, to ensure React Fast Refresh and JSX, include plugin-react if available.

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  },
  build: {
    outDir: 'dist'
  }
})
