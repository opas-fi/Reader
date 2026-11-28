import {deploymentBase} from './deployment-base.ts';
import { audioInventory } from './audio-inventory-plugin.ts';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { runtimePublicAssets } from './public-assets-plugin.ts';
import {audioPackaging} from './audio-packaging.ts';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

// https://vite.dev/config/
export default defineConfig(()=>{
 const packaging=audioPackaging(dirname(fileURLToPath(import.meta.url)));
 return defineConfig({
  plugins: [
    react(),
    audioInventory(packaging),
    runtimePublicAssets(packaging),
  ],
  build: { copyPublicDir: false },
  base: deploymentBase(process.env.VITE_BASE_PATH),
  // Scan the real app entry, rather than generated review/coverage HTML.
  optimizeDeps: { entries: ['index.html'] },
  test: {
    pool: 'threads',
    maxWorkers: 2,
    testTimeout: 15000,
    coverage: {
      provider: 'v8',
      reportsDirectory: '../workspace/quran-reader-artifacts/coverage',
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/test/**', 'src/main.tsx', 'src/**/vite-env.d.ts'],
      reporter: ['text', 'html', 'json-summary', 'json'],
    },
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    include: ['src/test/**/*.test.ts', 'src/test/**/*.test.tsx'],
  },
 });
});
