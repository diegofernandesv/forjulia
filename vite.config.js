import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the published site from /forjulia/ (the repo's name).
// The local preview stays at the root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/forjulia/' : '/',
  plugins: [react()],
}))
