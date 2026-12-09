/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Unit tests only: e2e/ holds Playwright specs, run with `npm run e2e`.
    include: ['src/**/*.test.{ts,tsx}'],
    // Annotorious imports named exports from OpenSeadragon, a CommonJS module that Node's ESM loader cannot split
    // up; transforming it with Vite (as the dev server and the build do) can.
    server: { deps: { inline: [/@annotorious\//] } },
  },
})
