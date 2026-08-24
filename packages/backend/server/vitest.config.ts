import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

const rootDir = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  plugins: [
    swc.vite({
      jsc: {
        parser: {
          syntax: 'typescript',
          decorators: true,
          dynamicImport: true,
        },
        target: 'es2022',
        transform: {
          decoratorMetadata: true,
          legacyDecorator: true,
        },
      },
    }),
  ],
  resolve: {
    alias: {
      ava: resolve(rootDir, './src/__tests__/test-helpers/ava-shim.ts'),
    },
  },
  test: {
    environment: 'node',
    testTimeout: 60000,
    hookTimeout: 60000,
    setupFiles: [
      resolve(rootDir, './src/prelude.ts'),
    ],
    include: [
      'src/__tests__/**/*.spec.ts',
      'src/__tests__/**/*.e2e.ts',
    ],
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      '**/*.gen.ts',
    ],
    env: {
      NODE_ENV: 'test',
      DEPLOYMENT_TYPE: 'affine',
      MAILER_HOST: '0.0.0.0',
      MAILER_PORT: '1025',
      MAILER_USER: 'noreply@toeverything.info',
      MAILER_PASSWORD: 'affine',
      MAILER_SENDER: 'noreply@toeverything.info',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: './.coverage',
    },
  },
});
