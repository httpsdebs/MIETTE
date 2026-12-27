import { defineConfig } from 'vite'

export default defineConfig({
  root: 'web',
  publicDir: '../public',
  base: '/MIETTE/',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsInlineLimit: 90000,
    target: 'es2022',
    modulePreload: false,
  },
  server: { host: '127.0.0.1' },
})
