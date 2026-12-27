import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('recipes.json')) return 'recipes-data'
          if (id.includes('bonus-content.json')) return 'bonus-data'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
})
