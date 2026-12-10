import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages처럼 하위 주소(/ai-guide-metislab/)에 올릴 때는 BASE_PATH 로 경로를 알려 줍니다. 기본값은 '/'.
declare const process: { env: Record<string, string | undefined> };
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // 새 버전이 있으면 사용자에게 알리고, 사용자가 눌렀을 때 갱신합니다.
      registerType: 'prompt',
      includeAssets: ['icons/*.png', 'brand/*.png', 'logos/*.png', 'data/*.json'],
      manifest: {
        name: 'AI GUIDE by METISLAB',
        short_name: 'AI GUIDE',
        description: '처음 만나는 AI, 누구나 쉽게. AI 도구·기능·용어를 배우고 실습하는 학습 가이드',
        lang: 'ko',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F4FAFB',
        theme_color: '#0A7EA4',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,json,webmanifest}', 'fonts/*.woff2'],
        navigateFallback: `${base}index.html`,
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // 글꼴 파일은 처음 사용할 때 저장해 두고 다음부터는 저장본을 씁니다.
            urlPattern: ({ url }) => url.pathname.endsWith('.woff2'),
            handler: 'CacheFirst',
            options: { cacheName: 'fonts', cacheableResponse: { statuses: [0, 200] }, expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 365 } },
          },
        ],
      },
    }),
  ],
});
