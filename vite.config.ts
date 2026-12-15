import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'

const projectRoot = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(projectRoot, 'index.html'),
        tools: resolve(projectRoot, 'tools/index.html'),
        buymeashake: resolve(projectRoot, 'buymeashake.html'),
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: process.env.ASLNS_API_TARGET || 'http://127.0.0.1:3001',
        changeOrigin: true,
      },
    },
  },
})
