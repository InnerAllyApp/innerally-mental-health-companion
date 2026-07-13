// Copies the Rive WASM runtime into public/ so it can be self-hosted (required for
// offline PWA support — the default CDN fetch fails with no network). Run on postinstall
// so the file stays in sync with the installed @rive-app/canvas version.
import { copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(root, 'node_modules/@rive-app/canvas/rive.wasm');
const dest = resolve(root, 'public/rive.wasm');

if (!existsSync(src)) {
  console.warn('[copy-rive-wasm] source not found, skipping:', src);
  process.exit(0);
}

copyFileSync(src, dest);
console.log('[copy-rive-wasm] copied rive.wasm -> public/rive.wasm');
