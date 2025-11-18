import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true, // Enable network access (allows others on your network to access)
    open: true
  },
  build: {
    // Ensure .htaccess is copied to dist folder
    copyPublicDir: true
  }
})

