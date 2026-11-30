/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base so the same build works on GitHub Pages (/kiddle/), Vercel (/) and `vite preview`.
  base: './',
  plugins: [react()],
  server: {
    port: 5284,
    strictPort: true,
  },
  preview: {
    port: 5285,
    strictPort: true,
  },
  build: {
    target: 'es2023',
    sourcemap: true,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
  },
})
