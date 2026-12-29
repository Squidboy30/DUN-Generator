import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Dev: serve ../src at / so tile JPGs are reachable as /tiles/<code>.jpg
// Build: publicDir off, so 115MB of src/ is never copied into the bundle.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: './',
  publicDir: command === 'serve' ? resolve(__dirname, '../src') : false,
  build: { outDir: resolve(__dirname, '../modules/dungeon3d'), emptyOutDir: true },
}))
