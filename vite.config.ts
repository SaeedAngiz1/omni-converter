/// <reference types="vitest" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true
  },
  test: {
    // jsdom globally — pure-unit tests (csv/format/convert/heic) don't touch
    // the DOM but per-test jsdom overhead is tiny on vitest 1.6, and a single
    // environment keeps the test config predictable. test/setup.ts restores
    // a W3C Storage polyfill (Node 22's experimental localStorage can shadow
    // jsdom's and ships without `.clear()` / `.setItem()`).
    environment: 'jsdom',
    include: ['test/**/*.test.ts', 'test/**/*.test.tsx'],
    globals: false,
    setupFiles: ['./test/setup.ts'],
  },
})