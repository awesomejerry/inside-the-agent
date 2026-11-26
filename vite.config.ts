import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the built site works on GitHub Pages project URLs,
// Cloudflare Pages, and Vercel without a server rewrite.
export default defineConfig({
  base: './',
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
