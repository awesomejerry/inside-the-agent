import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Project-site path for https://awesomejerry.github.io/inside-the-agent/
export default defineConfig({
  base: '/inside-the-agent/',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 4731,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 4731,
    strictPort: true,
  },
})
