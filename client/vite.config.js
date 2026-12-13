import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the client runs on port 5173 and the API on port 3000.
// The proxy forwards /tasks to the API so the client can use relative URLs.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/tasks': process.env.API_URL || 'http://localhost:3000',
    },
  },
});
