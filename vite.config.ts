import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig(({ mode }) => ({
  base: mode === 'pages'
    ? `${(process.env.PAGES_BASE_PATH ?? '/aurelia-estates').replace(/\/+$/, '')}/`
    : '/',
  plugins: [react(), tailwindcss()],
}))
