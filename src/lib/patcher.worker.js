import { hackFileUrls } from '../hacks/hackFiles.js';
import { buildPatchedRom, pythonEnvironment } from './pythonPatcher.js';

// Building takes minutes. In a worker the page stays responsive and can cancel at any time.
self.onmessage = async ({ data: { hackId, roms, pyodideUrl } }) => {
  try {
    const [pyodide, hackFiles] = await Promise.all([startPython(pyodideUrl), downloadHackFiles(hackId)]);
    const patchedRom = buildPatchedRom(pyodide, hackId, hackFiles, roms, (progress) =>
      self.postMessage({ type: 'progress', progress })
    );
    self.postMessage({ type: 'done', patchedRom }, [patchedRom.buffer]);
  } catch (error) {
    self.postMessage({ type: 'failed', details: String(error?.message ?? error) });
  }
};

async function startPython(pyodideUrl) {
  const { loadPyodide } = await import(/* @vite-ignore */ `${pyodideUrl}pyodide.mjs`);
  return loadPyodide({ indexURL: pyodideUrl, env: pythonEnvironment });
}

async function downloadHackFiles(hackId) {
  const downloads = Object.entries(hackFileUrls[hackId]).map(async ([path, url]) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Could not download ${path} (HTTP ${response.status})`);
    return [path, new Uint8Array(await response.arrayBuffer())];
  });
  return Object.fromEntries(await Promise.all(downloads));
}
