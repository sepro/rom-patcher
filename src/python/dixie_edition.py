"""Builds Donkey Kong Land: Dixie Edition with the submodule's own build script."""
import hashlib
import re
import sys
import tempfile
from pathlib import Path

# A generator rewrites a module that ships with the hack, a cached copy could hide the new one
sys.dont_write_bytecode = True

import build_dixie
import in_process_subprocess

build_dixie.subprocess = in_process_subprocess

GENERATOR_MESSAGE = re.compile(r"\[(\d+)/(\d+)\]\s*(.+)")
STEP_COUNT = len(build_dixie.STEPS) + 2


def build(roms, report_progress):
    def on_log(message):
        generator = GENERATOR_MESSAGE.search(message)
        if generator:
            report_progress(int(generator[1]) + 1, STEP_COUNT, generator[3])

    report_progress(1, STEP_COUNT, "Applying the base patch")
    with tempfile.TemporaryDirectory() as folder:
        paths = {}
        for slot, data in roms.items():
            paths[slot] = Path(folder) / f"{slot}.gb"
            paths[slot].write_bytes(data)
        patched_rom, manifest = build_dixie.build(paths["dkl1"], paths["dkl2"], log=on_log)

    report_progress(STEP_COUNT, STEP_COUNT, "Checking the finished ROM")
    checksum = hashlib.sha1(patched_rom).hexdigest()
    if checksum != manifest["output_sha1"]:
        raise ValueError(f"the result has SHA-1 {checksum}, expected {manifest['output_sha1']}")
    return patched_rom
