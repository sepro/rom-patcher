import { loadPyodide } from 'pyodide';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildPatchedRom, pythonEnvironment } from '../src/lib/pythonPatcher.js';
import { createFakeDixie, createFakeJurassicPark } from './fakeHacks.js';
import { sha1 } from './fakeRoms.js';

let pyodide;

beforeEach(async () => {
  pyodide = await loadPyodide({ env: pythonEnvironment });
});

describe('Jurassic Park DX', () => {
  it('builds the released ROM with patch.py', () => {
    const { files, roms, target } = createFakeJurassicPark();
    const progress = [];
    const patchedRom = buildPatchedRom(pyodide, 'jurassic-park', files, roms, (update) => progress.push(update));

    expect(patchedRom).toBeInstanceOf(Uint8Array);
    expect(sha1(patchedRom)).toBe(sha1(target));
    expect(progress.at(-1)).toEqual({ step: 2, stepCount: 2, label: 'Checking the finished ROM' });
  });

  it('refuses a damaged patch', () => {
    const { files, roms } = createFakeJurassicPark();
    files['jurassic-park-dx.bps'][1000] ^= 0xff;
    expect(() => buildPatchedRom(pyodide, 'jurassic-park', files, roms, () => {})).toThrow(/damaged/);
  });
});

describe('Dixie Edition', () => {
  it('runs every generator of build_dixie.py without starting processes', () => {
    const { files, roms, target } = createFakeDixie();
    const progress = [];
    const patchedRom = buildPatchedRom(pyodide, 'dixie', files, roms, (update) => progress.push(update));

    expect(sha1(patchedRom)).toBe(sha1(target));
    expect(progress.map(({ step }) => step)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  });

  it('reports why a generator failed', () => {
    const { files, roms } = createFakeDixie({ failingGenerator: 'tools/dixie/compose_pop.py' });
    expect(() => buildPatchedRom(pyodide, 'dixie', files, roms, () => {})).toThrow(/compose_pop\.py failed[\s\S]*out of space/);
  });
});
