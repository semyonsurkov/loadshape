import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: [
    'src/index.ts',
    'src/skeleton/index.ts',
    'src/styles.css',
    'src/skeleton.css',
    'src/tanstack-router.tsx',
  ],
  deps: { neverBundle: ['./skeleton/index.js'] },
  format: 'esm',
  unbundle: true,
  platform: 'neutral',
  dts: true,
  css: {
    splitting: true,
  },
});
