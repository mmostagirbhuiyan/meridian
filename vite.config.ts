import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 10000,
    rollupOptions: {
      output: {
        manualChunks: {
          'webllm': ['@mlc-ai/web-llm'],
          'three': ['three', '@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
  plugins: [react()],
  base: '/multi-fund-model/',
});
