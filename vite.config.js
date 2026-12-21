import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // While developing, send /api requests to the back end on port 3001
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
