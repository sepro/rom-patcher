import { createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';

export const sha1 = (bytes) => createHash('sha1').update(bytes).digest('hex');

/** A file with a valid Game Boy header and made-up contents, so no real game is needed. */
export function createFakeRom({ title = 'TEST GAME', size = 32 * 1024, seed = 1 } = {}) {
  const rom = new Uint8Array(size).map((_, index) => (index * 31 + seed * 17) & 0xff);
  rom.fill(0, 0x134, 0x144);
  rom.set(new TextEncoder().encode(title), 0x134);
  return withFixedChecksums(rom);
}

export function withFixedChecksums(rom) {
  let headerChecksum = 0;
  for (const byte of rom.subarray(0x134, 0x14d)) headerChecksum = (headerChecksum - byte - 1) & 0xff;
  rom[0x14d] = headerChecksum;
  rom[0x14e] = rom[0x14f] = 0;
  const globalChecksum = rom.reduce((sum, byte) => sum + byte, 0) & 0xffff;
  rom[0x14e] = globalChecksum >> 8;
  rom[0x14f] = globalChecksum & 0xff;
  return rom;
}

/** The simplest valid BPS patch: it stores the complete target. */
export function createBpsPatch(source, target) {
  const TARGET_READ = 1;
  const body = Buffer.concat([
    Buffer.from('BPS1'),
    encodeNumber(source.length),
    encodeNumber(target.length),
    encodeNumber(0),
    encodeNumber(((target.length - 1) << 2) | TARGET_READ),
    target,
    littleEndian(crc32(source)),
    littleEndian(crc32(target))
  ]);
  return new Uint8Array(Buffer.concat([body, littleEndian(crc32(body))]));
}

function encodeNumber(number) {
  const bytes = [];
  for (;;) {
    const lowBits = number & 0x7f;
    number >>= 7;
    if (number === 0) return Buffer.from([...bytes, 0x80 | lowBits]);
    bytes.push(lowBits);
    number -= 1;
  }
}

function littleEndian(number) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(number >>> 0);
  return buffer;
}
