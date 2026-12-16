import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  // En desarrollo /api va al back local, igual que Vercel lo reenvía a Render en producción.
  server: { proxy: { '/api': 'http://localhost:8080' } },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    coverage: {
      provider: 'v8',
      // projectRoot: Sonar analiza desde la raíz del repo, no desde frontend/.
      reporter: ['text', ['lcov', { projectRoot: '..' }]],
      include: ['src/**/*.{ts,tsx}'],
      // Sin lógica: solo arranca la app.
      exclude: ['src/main.tsx', 'src/test/**', 'src/**/*.test.tsx'],
      // Quality Gate del proyecto (ADR-0005).
      thresholds: { lines: 90, functions: 90, branches: 90, statements: 90 },
    },
  },
})
