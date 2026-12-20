import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Large libraries change rarely, so they get their own files that browsers can keep cached
// between releases of the app code.
const vendorChunks: Record<string, string[]> = {
  react: ['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler'],
  mui: ['@mui/material', '@mui/system', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
  state: ['@reduxjs/toolkit', 'react-redux', 'redux', 'reselect', 'immer'],
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          for (const [chunk, packages] of Object.entries(vendorChunks)) {
            if (packages.some((name) => id.includes(`/node_modules/${name}/`))) return chunk
          }
          return undefined
        },
      },
    },
  },
})
