# ROM Patcher

A website that builds two Game Boy ROM hacks from the visitor's own ROMs, entirely in the browser:

| Hack | ROMs needed | Result |
|---|---|---|
| [Donkey Kong Land: Dixie Edition](https://github.com/sepro/dkl-dixie-release) | Donkey Kong Land and Donkey Kong Land 2 | `dkl1_dixie.gb` |
| [Jurassic Park DX](https://github.com/sepro/Jurassic-Park-DX) | Jurassic Park (USA) | `Jurassic Park DX.gbc` |

There are no ROMs in this repository, and ROMs are never uploaded. Visitors need legally obtained copies of the games.

## Getting started

### In a dev container

With Docker and the VS Code **Dev Containers** extension, clone the repository with its submodules (see below), open the
folder and choose **Reopen in Container**. Node.js, Python with Pillow, the GitHub CLI and the test browser are all
included, so you can go straight to `npm run dev`.

### On your own machine

You need Node.js 22.12 or newer.

```bash
git clone --recurse-submodules https://github.com/sepro/rom-patcher.git
cd rom-patcher
npm install
npm run dev
```

If you cloned without submodules, run `git submodule update --init`.

| Command | What it does |
|---|---|
| `npm run dev` | Starts a local development site |
| `npm run build` | Builds the site into `docs/` |
| `npm run preview` | Serves the built site locally |
| `npm test` | Tests the file checks and the Python patchers |
| `npm run test:browser` | Clicks through the built site (run `npm run build` first, and `npx playwright install chromium` once) |

The tests use made-up games, so they need no real ROMs.

## Publishing on GitHub Pages

`docs/` holds the finished site and is committed on purpose. Every push to `main` publishes that folder through
`.github/workflows/deploy.yml`, so run `npm run build` and commit `docs/` to update the live site.

This needs one setting: under **Settings > Pages**, set **Source** to **GitHub Actions**. The "Deploy from a branch"
option also downloads the submodules, and fails when one of them is private.

## Updating a hack

```bash
git submodule update --remote
npm run build
npm test && npm run test:browser
git add patches docs && git commit -m "Update the ROM hacks"
```

Versions, checksums, patches and screenshots all come from the submodules. If the Dixie title or helicopter screenshot,
or the main gate one, changed, also run `python3 scripts/make_cutouts.py` (needs Pillow) before building.

## How it works

1. `src/lib/checkFiles.js` identifies each file by its SHA-1, whichever slot it was dropped on, and explains what is
   wrong with files it can't use.
2. `src/lib/patcher.worker.js` starts Python ([Pyodide](https://pyodide.org)) in a background worker and loads the
   hack's own patcher from the submodule, unchanged.
3. `src/python/` connects the two. Browsers can't start processes, so `in_process_subprocess.py` runs Dixie Edition's
   generator scripts one after the other inside the same Python.
4. The result is checked twice, by Python and again by the page. A download only appears if it is identical to the
   released build.

## Disclaimer

Non-commercial fan project, not affiliated with or endorsed by Nintendo, Rare, Ocean, Universal, Amblin or any other
rights holder.
