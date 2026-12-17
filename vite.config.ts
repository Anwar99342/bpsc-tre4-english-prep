import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

function injectSwPrecacheManifest(): Plugin {
  return {
    name: 'inject-sw-precache-manifest',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const swPath = path.join(distDir, 'sw.js');
      const assetsDir = path.join(distDir, 'assets');
      if (!fs.existsSync(swPath)) return;

      const extraAssets: string[] = [];
      if (fs.existsSync(assetsDir)) {
        for (const entry of fs.readdirSync(assetsDir)) {
          extraAssets.push(`./assets/${entry}`);
        }
      }

      let swSource = fs.readFileSync(swPath, 'utf8');
      const version = String(Date.now());
      swSource = swSource.replace('__CACHE_VERSION__', version);
      const injection =
        extraAssets.length > 0 ? ',\n  ' + extraAssets.map((a) => `'${a}'`).join(',\n  ') : '';
      swSource = swSource.replace('/*__EXTRA_BUILD_ASSETS__*/', injection);
      fs.writeFileSync(swPath, swSource, 'utf8');
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), injectSwPrecacheManifest()],
});
