import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  // GitHub Pages publica el sitio en /rojas-saenz-wilson-parcial/; en desarrollo se sirve en /.
  base: command === 'build' ? '/rojas-saenz-wilson-parcial/' : '/',
}))
