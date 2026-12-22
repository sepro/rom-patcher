import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative URLs let the same build work at a domain root or in a GitHub Pages subfolder
  base: './',
  plugins: [svelte()],
  // A fixed address, so VS Code can always forward it out of the dev container
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
  worker: { format: 'es' },
  build: {
    // GitHub Pages can serve this folder straight from the main branch
    outDir: 'docs',
    emptyOutDir: true,
    // The worker fetches the patch files by URL, so they have to stay separate files
    assetsInlineLimit: 0
  },
  test: {
    include: ['tests/*.test.js'],
    // Starting Python takes a few seconds
    testTimeout: 60_000,
    hookTimeout: 60_000
  }
});
