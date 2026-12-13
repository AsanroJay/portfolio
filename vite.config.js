import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// BASE_PATH is set by the GitHub Actions workflow:
//   "/" for a user site (AsanroJay.github.io)
//   "/<repo>/" for a project site (AsanroJay.github.io/<repo>)
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss()],
})
