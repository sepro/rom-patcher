import { formatSize, hasValidHeader, readTitle, sha1Hex, withoutCopierHeader } from './gameBoyRom.js';

// The largest Game Boy games are 8 MB, anything bigger is not worth reading into memory
const MAX_FILE_SIZE = 8 * 1024 * 1024 + 512;
const ARCHIVE_NAME = /\.(zip|7z|rar|gz)$/i;

/**
 * Checks a file the visitor picked. The checksum decides which game it is, so a ROM
 * dropped on the wrong slot can still be put in the right one.
 *
 * @returns {Promise<{accepted: true, romId: string, rom: Uint8Array, sha1: string}
 *   | {accepted: false, problem: string, advice: string}>}
 */
export async function checkInputFile(file, hack, expectedRom, allHacks = [hack]) {
  if (ARCHIVE_NAME.test(file.name)) {
    return reject('This file is still zipped', 'Unzip it first, then add the .gb file inside.');
  }
  if (file.size === 0) return reject('This file is empty', 'Try copying it again from where you got it.');
  if (file.size > MAX_FILE_SIZE) {
    return reject('This file is too big', `Game Boy ROMs are much smaller. We expect ${formatSize(expectedRom.size)}.`);
  }

  const rom = withoutCopierHeader(new Uint8Array(await file.arrayBuffer()));
  const sha1 = await sha1Hex(rom);

  const matchingRom = hack.roms.find((candidate) => candidate.sha1 === sha1);
  if (matchingRom) return { accepted: true, romId: matchingRom.id, rom, sha1 };

  return explainMismatch(rom, sha1, expectedRom, allHacks);
}

function explainMismatch(rom, sha1, expectedRom, allHacks) {
  const patchedHack = allHacks.find((hack) => hack.output.sha1 === sha1);
  if (patchedHack) {
    return reject(`This is already ${patchedHack.name}`, `Add the original ${expectedRom.name} ROM instead.`);
  }

  const otherHack = allHacks.find((hack) => hack.roms.some((rom) => rom.sha1 === sha1));
  if (otherHack) {
    return reject(`This ROM is for ${otherHack.name}`, `This slot needs ${expectedRom.name}. Or pick ${otherHack.name} in step 1.`);
  }

  if (!hasValidHeader(rom)) {
    return reject('This isn’t a working Game Boy ROM', `Add an unmodified .gb file of ${expectedRom.name}.`);
  }

  const title = readTitle(rom);
  const titleHint = title ? ` The file calls itself “${title}”.` : '';
  return reject(
    `This isn’t the ${expectedRom.name} ROM we need`,
    `It could be another game or version, or a changed or damaged copy.${titleHint}`
  );
}

/** Second, independent check of what the Python patcher returned. */
export async function checkPatchedRom(patchedRom, expectedOutput) {
  return (
    patchedRom.length === expectedOutput.size &&
    hasValidHeader(patchedRom) &&
    (await sha1Hex(patchedRom)) === expectedOutput.sha1
  );
}

function reject(problem, advice) {
  return { accepted: false, problem, advice };
}
