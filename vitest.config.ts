import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

// The `@/` alias is resolved explicitly: vite-tsconfig-paths stopped resolving
// it under Vitest 4, which left every unit test importing `@/…` failing.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/app/**/page.tsx', 'src/app/**/*.tsx'],
    },
  },
})
