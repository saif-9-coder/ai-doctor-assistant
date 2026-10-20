/**
 * ============================================================================
 * FILE: frontend/vite.config.js
 * ============================================================================
 * PURPOSE:
 *   Vite bundler configuration for the React frontend application.
 *   - Configures @vitejs/plugin-react for fast JSX compilation & HMR.
 *   - Configures development dev server on port 3000.
 *   - Configures reverse proxy for `/api` pointing to Express backend at http://localhost:5000
 *     so frontend API calls work without CORS friction.
 * ============================================================================
 */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      }
    }
  }
})
