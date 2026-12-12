import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // With VITE_API_BASE_URL=/api the browser calls the API on this same server, which passes it
    // to the backend. That lets one shared link (e.g. a Cloudflare tunnel) serve both.
    proxy: {
      '/api': {
        // WEATHER_BACKEND_URL: set by start-local-weather (local port or the hosted Render backend).
        target: process.env.WEATHER_BACKEND_URL || 'http://localhost:8080',
        changeOrigin: true,
        // To the browser this is a same-site call, so CORS doesn't apply. Drop the Origin header so
        // the backend doesn't reject sign-in/save as a cross-site request when opened via a tunnel link.
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
        },
      },
    },
    // Allow temporary Cloudflare tunnel links (https://<random>.trycloudflare.com).
    allowedHosts: ['.trycloudflare.com'],
  },
  build: {
    rolldownOptions: {
      output: {
        // Libraries in their own long-cached files: a redeploy that only changes app code
        // doesn't make returning visitors download React, React Router or Leaflet again.
        advancedChunks: {
          groups: [
            { name: 'vendor-react', test: /node_modules[\/](react|react-dom|scheduler)[\/]/ },
            { name: 'vendor-router', test: /node_modules[\/]react-router[\/]/ },
            { name: 'vendor-leaflet', test: /node_modules[\/](leaflet|react-leaflet|@react-leaflet)[\/]/ },
          ],
        },
      },
    },
  },
});
