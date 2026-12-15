import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => mode === 'static' ? {
  base: './',
  build: { outDir: 'dist-static' },
} : {});
