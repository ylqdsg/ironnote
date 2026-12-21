import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function ironnotePrecachePlugin(): Plugin {
  return {
    name: 'ironnote-precache-sw',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve('dist');
      const swPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const assetsDir = path.join(distDir, 'assets');
      const assetUrls = fs.existsSync(assetsDir)
        ? fs
            .readdirSync(assetsDir)
            .filter((name) => !name.endsWith('.map'))
            .sort()
            .map((name) => `/assets/${name}`)
        : [];

      const precacheUrls = [
        '/',
        '/manifest.json',
        '/icon.svg',
        '/icon-192.png',
        '/icon-512.png',
        '/apple-touch-icon.png',
        ...assetUrls,
      ];

      const swTemplate = fs.readFileSync(swPath, 'utf8');
      const hash = crypto
        .createHash('sha256')
        .update(precacheUrls.join('|'))
        .update(fs.readFileSync(path.join(distDir, 'index.html')))
        .update(swTemplate)
        .digest('hex')
        .slice(0, 10);

      const content = swTemplate
        .replace('__CACHE_NAME__', `ironnote-${hash}`)
        .replace('__PRECACHE_URLS__', JSON.stringify(precacheUrls, null, 2));

      fs.writeFileSync(swPath, content, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), ironnotePrecachePlugin()],
});
