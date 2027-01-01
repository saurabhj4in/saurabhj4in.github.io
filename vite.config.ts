import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// User site (https://saurabhj4in.github.io) + deployed by GitHub Actions
export default defineConfig({
  base: '/',                 // ✅ root path for a user site
  plugins: [react()],
})
