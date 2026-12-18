import { defineConfig } from 'vite';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cpSync, existsSync, mkdirSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

function preserveStaticAndSubApps() {
  const copyTargets = [
    ['img', 'img'],
    ['manifest.json', 'manifest.json'],
    ['sw.js', 'sw.js'],
    ['projects/asignacion_turnos', 'projects/asignacion_turnos'],
    ['projects/bingo_card_generator', 'projects/bingo_card_generator'],
    ['projects/connection-lab', 'projects/connection-lab'],
    ['projects/pixel_bet', 'projects/pixel_bet'],
  ];

  return {
    name: 'preserve-static-and-sub-apps',
    closeBundle() {
      const outDir = resolve(__dirname, 'dist');
      for (const [srcRel, destRel] of copyTargets) {
        const src = resolve(__dirname, srcRel);
        const dest = resolve(__dirname, outDir, destRel);
        if (!existsSync(src)) continue;
        mkdirSync(dirname(dest), { recursive: true });
        cpSync(src, dest, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: '/',
  publicDir: false,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        projects: resolve(__dirname, 'projects/index.html'),
      },
    },
  },
  plugins: [preserveStaticAndSubApps()],
});
