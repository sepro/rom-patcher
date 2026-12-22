import { readFileSync } from 'node:fs';
import { createBpsPatch, createFakeRom, sha1, withFixedChecksums } from './fakeRoms.js';

const encode = (text) => new TextEncoder().encode(text);
const readPatchFile = (path) => new Uint8Array(readFileSync(new URL(`../patches/${path}`, import.meta.url)));

/** The real patch.py with a made-up game and patch. */
export function createFakeJurassicPark() {
  const source = createFakeRom({ title: 'FAKE PARK', size: 256 * 1024 });
  const target = createFakeRom({ title: 'FAKE PARK DX', size: 512 * 1024, seed: 2 });
  const release = {
    title: 'Jurassic Park DX',
    version: 'test',
    patch: 'jurassic-park-dx.bps',
    output: 'Jurassic Park DX.gbc',
    source: { name: 'Jurassic Park (USA)', size: source.length, sha1: sha1(source) },
    target: { size: target.length, sha1: sha1(target) }
  };
  return {
    roms: { jurassicPark: source },
    target,
    manifest: release,
    files: {
      'patch.py': readPatchFile('jurassic-park-dx/patch.py'),
      'release.json': encode(JSON.stringify(release)),
      'jurassic-park-dx.bps': createBpsPatch(source, target)
    }
  };
}

const GENERATED_ADDRESS = 0x4000;

/**
 * The real build_dixie.py with made-up games and tiny generators. Together the generators
 * check what the real ones rely on: shared files, rewritten modules and a clean start.
 */
export function createFakeDixie({ failingGenerator } = {}) {
  const dkl1 = createFakeRom({ title: 'FAKE LAND', size: 512 * 1024, seed: 3 });
  const dkl2 = createFakeRom({ title: 'FAKE LAND 2', size: 512 * 1024, seed: 4 });

  const target = dkl1.slice();
  target.set([dkl2[0x200], 42], GENERATED_ADDRESS);
  withFixedChecksums(target);

  const manifest = {
    version: 'test',
    inputs: {
      dkl1: { name: 'Donkey Kong Land (Game Boy)', sha1: sha1(dkl1) },
      dkl2: { name: 'Donkey Kong Land 2 (Game Boy)', sha1: sha1(dkl2) }
    },
    output_sha1: sha1(target),
    generated: [[1, GENERATED_ADDRESS, 2]]
  };

  const readRom = `
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
ROOT = Path(__file__).resolve().parents[2]
GEN = ROOT / "src" / "dkl1" / "dixie" / "gen"
import freed_layout
`;
  const generators = {
    'tools/make_screens.py': `${readRom}
assert freed_layout.VALUE == 1
for name in ("title", "game_over"):
    (GEN / f"{name}.asm").write_text("; nothing to place\\n")
`,
    'tools/dixie/compose_freed.py': `${readRom}
(Path(__file__).parent / "freed_layout.py").write_text("VALUE = 42\\n")
`,
    'tools/dixie/build_gfx.py': `${readRom}
first = open("rom/dkl2.gb", "rb").read()[0x200]
(GEN / "tile.bin").write_bytes(bytes([first]))
(GEN / "gfx.asm").write_text(
    'SECTION "tile", ROMX[$4000], BANK[$01]\\n    INCBIN "gen/tile.bin"\\n'
    f'    db {freed_layout.VALUE}\\n')
`,
    'tools/dixie/build_coin.py': `${readRom}
(GEN / "coin.asm").write_text("; nothing to place\\n")
`
  };
  for (const name of ['compose_net', 'compose_swing', 'compose_pop', 'compose_crawl', 'compose_respawn']) {
    generators[`tools/dixie/${name}.py`] = readRom;
  }
  if (failingGenerator) generators[failingGenerator] = 'raise SystemExit("out of space for 16 bytes")';

  return {
    roms: { dkl1, dkl2 },
    target,
    manifest,
    files: {
      'build_dixie.py': readPatchFile('dkl-dixie-release/build_dixie.py'),
      'data/manifest.json': encode(JSON.stringify(manifest)),
      'data/base.bps': createBpsPatch(dkl1, dkl1),
      'data/title.diff': new Uint8Array(1),
      'data/game_over.diff': new Uint8Array(1),
      'data/map_art.diff': new Uint8Array(1),
      'tools/screens.py': encode(''),
      'tools/dixie/freed_layout.py': encode('VALUE = 1\n'),
      ...Object.fromEntries(Object.entries(generators).map(([path, code]) => [path, encode(code)]))
    }
  };
}
