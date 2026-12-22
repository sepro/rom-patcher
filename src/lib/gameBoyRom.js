const HEADER_END = 0x150;
const COPIER_HEADER_SIZE = 512;
const ROM_BANK_SIZE = 16 * 1024;

export async function sha1Hex(bytes) {
  const digest = await crypto.subtle.digest('SHA-1', bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Some old cartridge copiers put 512 extra bytes in front of the game. */
export function withoutCopierHeader(bytes) {
  return bytes.length % ROM_BANK_SIZE === COPIER_HEADER_SIZE ? bytes.subarray(COPIER_HEADER_SIZE) : bytes;
}

/** A real Game Boy refuses to start a cartridge whose header checksum is wrong. */
export function hasValidHeader(rom) {
  if (rom.length < HEADER_END) return false;
  let checksum = 0;
  for (const byte of rom.subarray(0x134, 0x14d)) checksum = (checksum - byte - 1) & 0xff;
  return checksum === rom[0x14d];
}

export function readTitle(rom) {
  const printable = Array.from(rom.subarray(0x134, 0x144)).filter((byte) => byte >= 0x20 && byte < 0x7f);
  return String.fromCharCode(...printable).trim();
}

export function formatSize(byteCount) {
  return byteCount < 1024 ? `${byteCount} bytes` : `${Math.round(byteCount / 1024)} KB`;
}
