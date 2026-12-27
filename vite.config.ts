import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: { include: ['src/**/*.test.ts'] },
  build: {
    target: ['es2020', 'safari15'],
    chunkSizeWarningLimit: 1700,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'words', test: /data\/words\.json/ },
            { name: 'react', test: /node_modules\/(react-dom|react|scheduler)\// },
          ],
        },
      },
    },
  },
})
