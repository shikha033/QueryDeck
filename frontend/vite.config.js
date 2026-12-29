import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// alasql (the demo SQL engine) is large and loads only when a query is run
export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    target: 'es2019',
    chunkSizeWarningLimit: 700,
    sourcemap: false,
  },
});
