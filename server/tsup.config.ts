import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node24',
  clean: true,
  sourcemap: true,
  // @gereh/shared is TypeScript source with no build of its own, so it must be bundled in.
  noExternal: ['@gereh/shared'],
});
