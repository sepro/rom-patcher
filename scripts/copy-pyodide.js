import { copyFileSync, mkdirSync } from 'node:fs';

// Python is served from our own site instead of a CDN: visitors contact no third
// party, and the version always matches the one the tests ran against.
const runtimeFiles = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'pyodide-lock.json',
  'python_stdlib.zip'
];

mkdirSync('public/pyodide', { recursive: true });
for (const file of runtimeFiles) {
  copyFileSync(`node_modules/pyodide/${file}`, `public/pyodide/${file}`);
}
