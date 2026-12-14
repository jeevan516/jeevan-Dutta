import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv, type Plugin} from 'vite';
import {buildCsp} from './config/csp';

const securityHeaders = (chatApiUrl?: string): Plugin => ({
  name: 'security-meta',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<meta charset="UTF-8" />',
      `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${buildCsp(chatApiUrl)}" />`,
    ),
});

export default defineConfig(({mode}) => {
  // CI passes VITE_CHAT_API_URL as a process env var; a local .env file works too.
  const chatApiUrl = process.env.VITE_CHAT_API_URL || loadEnv(mode, process.cwd(), 'VITE_').VITE_CHAT_API_URL;
  return {
    base: './',
    plugins: [react(), tailwindcss(), securityHeaders(chatApiUrl)],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            motion: ['framer-motion'],
            charts: ['recharts'],
            pdf: ['jspdf', 'html2canvas'],
            icons: ['lucide-react'],
            portfolioData: ['./src/data/portfolioData.ts', './src/data/journey.generated.json'],
          },
        },
      },
    },
    preview: {
      headers: {
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        'X-Frame-Options': 'DENY',
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
