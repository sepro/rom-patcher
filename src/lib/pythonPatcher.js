import dixieBuilder from '../python/dixie_edition.py?raw';
import inProcessSubprocess from '../python/in_process_subprocess.py?raw';
import jurassicParkBuilder from '../python/jurassic_park_dx.py?raw';

const HACK_FOLDER = '/hack';
const BRIDGE_FOLDER = '/bridge';

const builders = {
  dixie: { module: 'dixie_edition', source: dixieBuilder },
  'jurassic-park': { module: 'jurassic_park_dx', source: jurassicParkBuilder }
};

// The hack's build script asks for a fixed seed, and Python only reads it while starting up
export const pythonEnvironment = { PYTHONHASHSEED: '0', HOME: '/home/pyodide' };

/**
 * Runs a hack's own Python patcher.
 *
 * @param {object} pyodide a started Pyodide runtime
 * @param {string} hackId
 * @param {Record<string, Uint8Array>} hackFiles the hack's repository files by relative path
 * @param {Record<string, Uint8Array>} roms original ROMs by slot id
 * @param {(progress: {step: number, stepCount: number, label: string}) => void} onProgress
 * @returns {Uint8Array} the patched ROM
 */
export function buildPatchedRom(pyodide, hackId, hackFiles, roms, onProgress) {
  const builder = builders[hackId];

  writeFiles(pyodide, HACK_FOLDER, hackFiles);
  writeFiles(pyodide, BRIDGE_FOLDER, {
    'in_process_subprocess.py': encodeText(inProcessSubprocess),
    [`${builder.module}.py`]: encodeText(builder.source)
  });

  pyodide.runPython(`
import importlib, sys
sys.path[:0] = ["${BRIDGE_FOLDER}", "${HACK_FOLDER}"]
importlib.invalidate_caches()
`);
  const pythonModule = pyodide.pyimport(builder.module);

  const pythonRoms = pyodide.toPy(roms);
  // Python bytes objects are required: the patchers slice, hash and compare them
  const romsAsBytes = pyodide.runPython('lambda roms: {slot: bytes(data) for slot, data in roms.items()}')(pythonRoms);
  const patchedRom = pythonModule.build(romsAsBytes, (step, stepCount, label) =>
    onProgress({ step, stepCount, label })
  );
  return patchedRom.toJs();
}

function writeFiles(pyodide, folder, files) {
  for (const [relativePath, content] of Object.entries(files)) {
    const path = `${folder}/${relativePath}`;
    pyodide.FS.mkdirTree(path.slice(0, path.lastIndexOf('/')));
    pyodide.FS.writeFile(path, content);
  }
}

function encodeText(text) {
  return new TextEncoder().encode(text);
}
