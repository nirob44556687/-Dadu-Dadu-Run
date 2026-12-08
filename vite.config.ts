import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'apple-touch-icon.png',
          'icon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'sprites/*.png',
          'sprites/*.jpg',
        ],
        manifest: {
          id: '/',
          name: 'Dadu Dadi Run',
          short_name: 'DaduDadiRun',
          description: 'Offline 3D endless runner mobile game where Dadu sprints down a three-lane city road while Dadi chases him from behind.',
          theme_color: '#1e3a8a',
          background_color: '#091122',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/pwa-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: '/pwa-maskable-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          globPatterns: [
            '**/*.{js,css,html,ico,svg}',
            'pwa-*.png',
            'apple-touch-icon.png',
            'sprites/*.{png,jpg}',
          ],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        },
        devOptions: {
          enabled: false,
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const unusedPromptUploads = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(unusedPromptUploads)) {
            fs.rmSync(unusedPromptUploads, {recursive: true, force: true});
          }
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {
              recursive: true,
              force: true,
              filter: (src) => !path.basename(src).startsWith('demo_'),
            });
          }
        },
      },
      // Prevents Vite 8 client TypeError ("Cannot read properties of undefined (reading 'send')")
      // when HMR is disabled via DISABLE_HMR=true in the AI Studio preview environment.
      {
        name: 'guard-disabled-hmr-client',
        apply: 'serve',
        transform(code: string, id: string) {
          const normalizedId = id.replace(/\\/g, '/');
          if (
            process.env.DISABLE_HMR === 'true' &&
            (normalizedId.includes('vite/dist/client/client.mjs') || normalizedId === '/@vite/client')
          ) {
            let patched = code.replace(
              'ws.send(JSON.stringify(data));',
              'if (ws && ws.readyState === ws.OPEN) ws.send(JSON.stringify(data));',
            );
            patched = patched.replace(
              'async connect(handlers) {',
              'async connect(handlers) {\n\t\t\treturn;',
            );
            return patched === code ? null : {code: patched, map: null};
          }
          return null;
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
