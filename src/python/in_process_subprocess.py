"""Stand-in for the `subprocess` module that runs Python scripts inside this interpreter.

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
