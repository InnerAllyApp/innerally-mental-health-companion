import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { VitePWA } from "vite-plugin-pwa";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'robots.txt'],
      manifest: {
        name: 'InnerAlly — Your Personal Transformation Companion',
        short_name: 'InnerAlly',
        description:
          "Gentle guidance for healing your inner critic, building self-worth, and becoming the confident, secure person you're meant to be.",
        theme_color: '#1a1a1a',
        background_color: '#0f1729',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app shell plus the self-hosted Rive WASM and .riv assets so animations
        // render offline. Raise the size limit since rive.wasm is ~1.9 MB.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,riv,wasm}'],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        // SPA fallback so React Router routes resolve offline. Exclude API/auth so those
        // always hit the network (no stale auth/session data).
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/, /supabase/],
      },
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
