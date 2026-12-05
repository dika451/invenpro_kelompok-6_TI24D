import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Saat `npm run dev`, request /api dan /uploads diteruskan ke server Express.
// Ubah port di bawah jika PORT di file .env back-end bukan 3000.
const BACKEND = process.env.VITE_BACKEND_URL || 'http://localhost:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': BACKEND,
      '/uploads': BACKEND
    }
  },
  build: { outDir: 'dist' }
});
