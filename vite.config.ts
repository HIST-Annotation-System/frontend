/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // The API is always on the page's own origin: CloudFront routes /api/* to it in production, and this proxy does in
  // development (the E2E run points it at its own API with API_PROXY_TARGET).
  server: { proxy: { '/api': process.env.API_PROXY_TARGET ?? 'http://localhost:8000' } },
  test: {
    // Unit tests only: e2e/ holds Playwright specs, run with `npm run e2e`.
    include: ['src/**/*.test.{ts,tsx}'],
    // HACK: Annotorious imports named exports from OpenSeadragon, a CommonJS module that Node's ESM loader cannot split
    // up; transforming it with Vite (as the dev server and the build do) can. Remove when: OpenSeadragon ships ES
    // modules (without this line, the tests that load Annotorious fail with "Named export 'Point' not found").
    server: { deps: { inline: [/@annotorious\//] } },
  },
})
