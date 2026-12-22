import { describe, expect, it } from 'vitest';
import { checkInputFile, checkPatchedRom } from '../src/lib/checkFiles.js';
import { createFakeRom, sha1 } from './fakeRoms.js';

const firstGame = createFakeRom({ title: 'FIRST', seed: 1 });
const secondGame = createFakeRom({ title: 'SECOND', seed: 2 });
const otherGame = createFakeRom({ title: 'OTHER', seed: 3 });
const patchedGame = createFakeRom({ title: 'PATCHED', seed: 4 });

const describeRom = (id, rom) => ({ id, name: id, size: rom.length, sha1: sha1(rom) });
const describeOutput = (rom) => ({ size: rom.length, sha1: sha1(rom) });

const hack = {
  name: 'Main Hack',
  roms: [describeRom('first', firstGame), describeRom('second', secondGame)],
  output: describeOutput(patchedGame)
};
const otherHack = { name: 'Other Hack', roms: [describeRom('other', otherGame)], output: { size: 1, sha1: '-' } };

const check = (bytes, name = 'game.gb') =>
  checkInputFile(new File([bytes], name), hack, hack.roms[0], [hack, otherHack]);

describe('checkInputFile', () => {
  it('accepts the expected ROM', async () => {
    expect(await check(firstGame)).toMatchObject({ accepted: true, romId: 'first' });
  });

  it('recognises a ROM that was dropped on the wrong slot', async () => {
    expect(await check(secondGame)).toMatchObject({ accepted: true, romId: 'second' });
  });

  it('removes a copier header', async () => {
    const withCopierHeader = new Uint8Array(512 + firstGame.length);
    withCopierHeader.set(firstGame, 512);
    const result = await check(withCopierHeader);
    expect(result.accepted).toBe(true);
    expect(sha1(result.rom)).toBe(sha1(firstGame));
  });

  it.each([
    ['a zipped file', firstGame, 'game.zip', /still zipped/],
    ['an empty file', new Uint8Array(), 'game.gb', /empty/],
    ['a huge file', new Uint8Array(9 * 1024 * 1024), 'game.gb', /too big/],
    ['an already patched ROM', patchedGame, 'game.gb', /already Main Hack/],
    ['a ROM of the other hack', otherGame, 'game.gb', /for Other Hack/],
    ['a file that is no ROM', new TextEncoder().encode('hello'), 'game.gb', /isn’t a working Game Boy ROM/],
    ['another game', createFakeRom({ title: 'TETRIS' }), 'game.gb', /isn’t the first ROM/]
  ])('rejects %s', async (_description, bytes, name, problem) => {
    expect(await check(bytes, name)).toMatchObject({ accepted: false, problem: expect.stringMatching(problem) });
  });

  it('rejects a ROM with a single changed byte', async () => {
    const damagedGame = firstGame.slice();
    damagedGame[0x2000] ^= 1;
    const result = await check(damagedGame);
    expect(result.accepted).toBe(false);
    expect(result.advice).toContain('FIRST');
  });
});

describe('checkPatchedRom', () => {
  it('accepts only the exact released build', async () => {
    const damagedOutput = patchedGame.slice();
    damagedOutput[0x3000] ^= 1;
    expect(await checkPatchedRom(patchedGame, hack.output)).toBe(true);
    expect(await checkPatchedRom(damagedOutput, hack.output)).toBe(false);
    expect(await checkPatchedRom(patchedGame.slice(0, -1), hack.output)).toBe(false);
  });
});
