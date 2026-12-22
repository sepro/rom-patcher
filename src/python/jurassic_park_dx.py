"""Builds Jurassic Park DX with the submodule's own patcher."""
from pathlib import Path

import patch


def build(roms, report_progress):
    report_progress(1, 2, "Applying the patch")
    patched_rom = patch.apply_bps(roms["jurassicPark"], Path(patch.PATCH).read_bytes())

    report_progress(2, 2, "Checking the finished ROM")
    if patch.sha1(patched_rom) != patch.INFO["target"]["sha1"]:
        raise ValueError("the result has the wrong SHA-1")
    return patched_rom
