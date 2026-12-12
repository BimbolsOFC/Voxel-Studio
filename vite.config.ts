import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], worker: { format: 'es' }, server: { port: 5173, strictPort: true,watch:{ignored:['**/release/**','**/minecraft-companion/**','**/*.zip','**/capture-workspace.png','**/.playwright-cli/**','**/*.ico','**/studio-preview.png']} }, build: { chunkSizeWarningLimit: 1600, rollupOptions: { output: { manualChunks: { three: ['three'] } } } } });
