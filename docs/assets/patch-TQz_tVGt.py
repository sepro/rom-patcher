#!/usr/bin/env python3
"""Jurassic Park DX patcher: turns your own Jurassic Park (USA) Game Boy ROM into Jurassic Park DX.

    python3 patch.py                      patch the matching .gb file in this folder
    python3 patch.py ROM.gb [OUT.gbc]     patch ROM.gb (default output: "Jurassic Park DX.gbc" next to it)

Only the Python standard library is needed (Python 3.8 or newer). The ROM is checked before and
after patching, so a wrong or damaged dump is refused instead of giving a broken game.
"""
import hashlib
import json
import os
import struct
import sys
import zlib

HERE = os.path.dirname(os.path.abspath(__file__))
INFO = json.load(open(os.path.join(HERE, "release.json"), encoding="utf-8"))
PATCH = os.path.join(HERE, INFO["patch"])


def read_num(data, k):
    n, shift = 0, 1
    while True:
        x = data[k]
        k += 1
        n += (x & 0x7F) * shift
        if x & 0x80:
            return n, k
        shift <<= 7
        n += shift


def apply_bps(src, patch):
    if patch[:4] != b"BPS1":
        raise ValueError("not a BPS patch")
    if struct.unpack("<I", patch[-4:])[0] != zlib.crc32(patch[:-4]):
        raise ValueError("the patch file is damaged, download it again")
    src_crc, dst_crc = struct.unpack("<II", patch[-12:-4])
    if zlib.crc32(src) != src_crc:
        raise ValueError("this is not the ROM the patch was made for")
    k = 4
    _, k = read_num(patch, k)
    dst_size, k = read_num(patch, k)
    meta, k = read_num(patch, k)
    k += meta
    out, src_rel, dst_rel = bytearray(), 0, 0
    while k < len(patch) - 12:
        d, k = read_num(patch, k)
        cmd, length = d & 3, (d >> 2) + 1
        if cmd == 0:                                  # SourceRead
            out += src[len(out):len(out) + length]
        elif cmd == 1:                                # TargetRead
            out += patch[k:k + length]
            k += length
        else:
            off, k = read_num(patch, k)
            off = (-1 if off & 1 else 1) * (off >> 1)
            if cmd == 2:                              # SourceCopy
                src_rel += off
                out += src[src_rel:src_rel + length]
                src_rel += length
            else:                                     # TargetCopy
                dst_rel += off
                for _ in range(length):
                    out.append(out[dst_rel])
                    dst_rel += 1
    if len(out) != dst_size or zlib.crc32(out) != dst_crc:
        raise ValueError("the result does not match the expected checksum")
    return bytes(out)


def sha1(data):
    return hashlib.sha1(data).hexdigest()


def find_rom():
    want = INFO["source"]["sha1"]
    for name in sorted(os.listdir(HERE)):
        if name.lower().endswith((".gb", ".gbc")):
            path = os.path.join(HERE, name)
            if os.path.getsize(path) == INFO["source"]["size"] and sha1(open(path, "rb").read()) == want:
                return path
    sys.exit("No matching ROM found in this folder.\n"
             f"Copy your {INFO['source']['name']} ROM here, or run: python3 patch.py ROM.gb")


def main():
    args = sys.argv[1:]
    if args and args[0] in ("-h", "--help"):
        print(__doc__)
        return
    if len(args) > 2:
        sys.exit(__doc__)
    rom_path = args[0] if args else find_rom()
    out_path = args[1] if len(args) > 1 else os.path.join(
        os.path.dirname(os.path.abspath(rom_path)), INFO["output"])

    rom = open(rom_path, "rb").read()
    src = INFO["source"]
    if sha1(rom) != src["sha1"]:
        sys.exit(f"{rom_path} is not the expected ROM.\n"
                 f"  expected: {src['name']}, {src['size']} bytes, SHA-1 {src['sha1']}\n"
                 f"  got:      {len(rom)} bytes, SHA-1 {sha1(rom)}\n"
                 "Only an unmodified dump of that cartridge works (other versions, already patched or "
                 "trimmed files are refused).")
    try:
        out = apply_bps(rom, open(PATCH, "rb").read())
    except ValueError as e:
        sys.exit(f"Patching failed: {e}")
    if sha1(out) != INFO["target"]["sha1"]:
        sys.exit("Patching failed: the result has the wrong SHA-1.")
    if os.path.abspath(out_path) == os.path.abspath(rom_path):
        sys.exit("Refusing to overwrite the original ROM: give another output name.")
    with open(out_path, "wb") as f:
        f.write(out)
    print(f"{INFO['title']} {INFO['version']} written to {out_path}")
    print(f"SHA-1 {INFO['target']['sha1']} (verified)")


if __name__ == "__main__":
    main()
