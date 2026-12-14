import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    // A minificação desestimula a inspeção casual, mas não substitui controles no servidor.
    build: {
        sourcemap: false,
        minify: 'esbuild'
    },
    server: {
        proxy: {
            '/api': {
                target: 'http://127.0.0.1:3001',
                changeOrigin: true
            }
        }
    }
});