var e=new URL(`build_dixie-DnebIfy0.py`,import.meta.url).href,t=new URL(`base-CWSHMzH-.bps`,import.meta.url).href,n=new URL(`game_over-DH_ertdk.diff`,import.meta.url).href,r=new URL(`manifest-B5jdPW8f.json`,import.meta.url).href,i=new URL(`map_art-OEO6K0NO.diff`,import.meta.url).href,a=new URL(`title-BQsZtkss.diff`,import.meta.url).href,o=new URL(`build_coin-7aYc3TA5.py`,import.meta.url).href,s=new URL(`build_game_over-eEGXtt5k.py`,import.meta.url).href,c=new URL(`build_gfx-2Skku4kj.py`,import.meta.url).href,l=new URL(`build_map-PkTMDV-k.py`,import.meta.url).href,u=new URL(`build_title-BQ30tXmM.py`,import.meta.url).href,d=new URL(`compose_crawl-CUMkeNG2.py`,import.meta.url).href,f=new URL(`compose_freed-EzVCACU1.py`,import.meta.url).href,p=new URL(`compose_net-BfSEajXx.py`,import.meta.url).href,m=new URL(`compose_pop-Coww2wuR.py`,import.meta.url).href,h=new URL(`compose_respawn-BP5uvwR4.py`,import.meta.url).href,g=new URL(`compose_swing-Bo6tehyo.py`,import.meta.url).href,_=new URL(`dkl1anim-C7DWQe8i.py`,import.meta.url).href,v=new URL(`dkl2anim-ONQC9BwU.py`,import.meta.url).href,y=new URL(`freed_layout-BuIxstXs.py`,import.meta.url).href,b=new URL(`inventory-EKz-m9QR.py`,import.meta.url).href,x=new URL(`mapping-BX11dSb5.py`,import.meta.url).href,S=new URL(`make_screens-gTieSFJo.py`,import.meta.url).href,C=new URL(`screens-CPR6NYJr.py`,import.meta.url).href,w=new URL(`jurassic-park-dx-CV3f6fvA.bps`,import.meta.url).href,T=new URL(`patch-TQz_tVGt.py`,import.meta.url).href,E=new URL(`release-B_sjUjkL.json`,import.meta.url).href;const D=/* #__PURE__ */ Object.assign({"/patches/dkl-dixie-release/build_dixie.py":e,"/patches/dkl-dixie-release/data/base.bps":t,"/patches/dkl-dixie-release/data/game_over.diff":n,"/patches/dkl-dixie-release/data/manifest.json":r,"/patches/dkl-dixie-release/data/map_art.diff":i,"/patches/dkl-dixie-release/data/title.diff":a,"/patches/dkl-dixie-release/tools/dixie/build_coin.py":o,"/patches/dkl-dixie-release/tools/dixie/build_game_over.py":s,"/patches/dkl-dixie-release/tools/dixie/build_gfx.py":c,"/patches/dkl-dixie-release/tools/dixie/build_map.py":l,"/patches/dkl-dixie-release/tools/dixie/build_title.py":u,"/patches/dkl-dixie-release/tools/dixie/compose_crawl.py":d,"/patches/dkl-dixie-release/tools/dixie/compose_freed.py":f,"/patches/dkl-dixie-release/tools/dixie/compose_net.py":p,"/patches/dkl-dixie-release/tools/dixie/compose_pop.py":m,"/patches/dkl-dixie-release/tools/dixie/compose_respawn.py":h,"/patches/dkl-dixie-release/tools/dixie/compose_swing.py":g,"/patches/dkl-dixie-release/tools/dixie/dkl1anim.py":_,"/patches/dkl-dixie-release/tools/dixie/dkl2anim.py":v,"/patches/dkl-dixie-release/tools/dixie/freed_layout.py":y,"/patches/dkl-dixie-release/tools/dixie/inventory.py":b,"/patches/dkl-dixie-release/tools/dixie/mapping.py":x,"/patches/dkl-dixie-release/tools/make_screens.py":S,"/patches/dkl-dixie-release/tools/screens.py":C}),O=/* #__PURE__ */ Object.assign({"/patches/jurassic-park-dx/jurassic-park-dx.bps":w,"/patches/jurassic-park-dx/patch.py":T,"/patches/jurassic-park-dx/release.json":E}),k={dixie:A(`/patches/dkl-dixie-release/`,D),"jurassic-park":A(`/patches/jurassic-park-dx/`,O)};function A(e,t){return Object.fromEntries(Object.entries(t).map(([t,n])=>[t.slice(e.length),n]))}var j=`"""Stand-in for the \`subprocess\` module that runs Python scripts inside this interpreter.

A browser cannot start processes, but build_dixie.py runs each generator as one. Giving it this
module instead keeps the submodule's own code unchanged.
"""
import contextlib
import gc
import importlib
import io
import os
import runpy
import sys
import traceback
from types import SimpleNamespace

PIPE = -1
STDOUT = -2


def run(command, cwd, **_ignored_options):
    _python, script = command
    output = io.StringIO()
    with _isolated(script, cwd), contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        exit_code = _run_script(script)
    return SimpleNamespace(returncode=exit_code, stdout=output.getvalue())


def _run_script(script):
    try:
        runpy.run_path(script, run_name="__main__")
    except SystemExit as stop:
        if stop.code is None or isinstance(stop.code, int):
            return stop.code or 0
        print(stop.code)
        return 1
    except Exception:
        traceback.print_exc()
        return 1
    return 0


@contextlib.contextmanager
def _isolated(script, cwd):
    """Give the script the fresh start a new process would have."""
    old_cwd, old_argv, old_path = os.getcwd(), sys.argv, sys.path[:]
    old_modules = set(sys.modules)
    os.chdir(cwd)
    sys.argv = [script]
    sys.path.insert(0, os.path.dirname(script))
    # Generators write modules that later ones import, so directory listings must not be cached
    importlib.invalidate_caches()
    try:
        yield
    finally:
        os.chdir(old_cwd)
        sys.argv, sys.path[:] = old_argv, old_path
        _forget_modules_from(cwd, old_modules)


def _forget_modules_from(folder, known_modules):
    # Modules keep the previous ROM data and layouts, a leftover would leak into the next script
    for name in set(sys.modules) - known_modules:
        origin = getattr(sys.modules[name], "__file__", None) or ""
        if origin.startswith(folder):
            del sys.modules[name]
    gc.collect()
`;const M=`/hack`,N=`/bridge`,P={dixie:{module:`dixie_edition`,source:`"""Builds Donkey Kong Land: Dixie Edition with the submodule's own build script."""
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

GENERATOR_MESSAGE = re.compile(r"\\[(\\d+)/(\\d+)\\]\\s*(.+)")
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
`},"jurassic-park":{module:`jurassic_park_dx`,source:`"""Builds Jurassic Park DX with the submodule's own patcher."""
from pathlib import Path

import patch


def build(roms, report_progress):
    report_progress(1, 2, "Applying the patch")
    patched_rom = patch.apply_bps(roms["jurassicPark"], Path(patch.PATCH).read_bytes())

    report_progress(2, 2, "Checking the finished ROM")
    if patch.sha1(patched_rom) != patch.INFO["target"]["sha1"]:
        raise ValueError("the result has the wrong SHA-1")
    return patched_rom
`}},F={PYTHONHASHSEED:`0`,HOME:`/home/pyodide`};function I(e,t,n,r,i){let a=P[t];L(e,M,n),L(e,N,{"in_process_subprocess.py":R(j),[`${a.module}.py`]:R(a.source)}),e.runPython(`
import importlib, sys
sys.path[:0] = ["${N}", "${M}"]
importlib.invalidate_caches()
`);let o=e.pyimport(a.module),s=e.toPy(r),c=e.runPython(`lambda roms: {slot: bytes(data) for slot, data in roms.items()}`)(s);return o.build(c,(e,t,n)=>i({step:e,stepCount:t,label:n})).toJs()}function L(e,t,n){for(let[r,i]of Object.entries(n)){let n=`${t}/${r}`;e.FS.mkdirTree(n.slice(0,n.lastIndexOf(`/`))),e.FS.writeFile(n,i)}}function R(e){return new TextEncoder().encode(e)}self.onmessage=async({data:{hackId:e,roms:t,pyodideUrl:n}})=>{try{let[r,i]=await Promise.all([z(n),B(e)]),a=I(r,e,i,t,e=>self.postMessage({type:`progress`,progress:e}));self.postMessage({type:`done`,patchedRom:a},[a.buffer])}catch(e){self.postMessage({type:`failed`,details:String(e?.message??e)})}};async function z(e){let{loadPyodide:t}=await import(
/* @vite-ignore */
`${e}pyodide.mjs`);return t({indexURL:e,env:F})}async function B(e){let t=Object.entries(k[e]).map(async([e,t])=>{let n=await fetch(t);if(!n.ok)throw Error(`Could not download ${e} (HTTP ${n.status})`);return[e,new Uint8Array(await n.arrayBuffer())]});return Object.fromEntries(await Promise.all(t))}