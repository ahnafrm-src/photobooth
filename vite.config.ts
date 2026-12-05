import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

/** Moves the inlined IIFE script to the end of <body> as a classic <script> so double-clicking dist/index.html (file://) works without module CORS errors. */
function classicScriptForFileProtocol(): Plugin {
  return {
    name: 'classic-script-for-file-protocol',
    closeBundle() {
      const outPath = path.resolve(__dirname, 'dist/index.html');
      if (!fs.existsSync(outPath)) return;
      const html = fs.readFileSync(outPath, 'utf8');
      const match = html.match(/<script type="module"[^>]*>([\s\S]*?)<\/script>/);
      if (!match) return;
      const scriptBody = match[1];
      const next = html
        .replace(match[0], '')
        .replace('</body>', `  <script>${scriptBody}</script>\n  </body>`);
      fs.writeFileSync(outPath, next, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), classicScriptForFileProtocol()],
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 100000000,
    chunkSizeWarningLimit: 5000,
    rollupOptions: {
      output: {
        format: 'iife',
      },
    },
  },
});
