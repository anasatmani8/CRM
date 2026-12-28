import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
    // Hidden until Shift+Alt+D, because its Ctrl+K would hide our own palette
    embeddedVisibility: 'passive',
  },
  plugins: [react(), tailwindcss()],
})
