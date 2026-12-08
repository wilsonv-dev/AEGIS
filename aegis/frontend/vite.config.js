import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // En GitHub Pages la app vive en /AEGIS/; el flujo de publicación define VITE_BASE.
  base: process.env.VITE_BASE ?? '/',
  server: {
    proxy: { '/api': process.env.AEGIS_API ?? 'http://127.0.0.1:8010' },
  },
})
