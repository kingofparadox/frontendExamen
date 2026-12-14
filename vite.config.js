// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { reactCompilerPreset } from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  server: {
    proxy: {
      '/tbk-api': {
        target: 'https://webpay3gint.transbank.cl',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/tbk-api/, ''),
        // Forzamos a que no intente mantener viva la conexión de forma rara
        headers: {
          Connection: 'keep-alive',
        },
      },
    },
  },
})