import { checkInputFile, checkPatchedRom } from './checkFiles.js';

const EMPTY_SLOT = { status: 'empty' };

/** Everything that happens on one hack's page: its ROM slots and its build. */
export class PatchSession {
  slots = $state({});
  phase = $state('collecting');
  progress = $state({ step: 0, stepCount: 0, label: '' });
  secondsElapsed = $state(0);
  failureDetails = $state('');
  patchedRom = $state.raw(null);

  isReady = $derived.by(() => this.hack.roms.every((rom) => this.slots[rom.id].status === 'accepted'));

  #worker = null;
  #clock = null;

  constructor(hack, allHacks) {
    this.hack = hack;
    this.allHacks = allHacks;
    this.#emptySlots();
  }

  async addFiles(files, preferredRomId) {
    for (const file of files) await this.#addFile(file, preferredRomId);
  }

  async #addFile(file, preferredRomId) {
    if (this.phase !== 'collecting') return;
    const openRoms = this.hack.roms.filter((rom) => !['accepted', 'checking'].includes(this.slots[rom.id].status));
    const targetRom =
      openRoms.find((rom) => rom.id === preferredRomId) ??
      openRoms.find((rom) => this.slots[rom.id].status === 'empty') ??
      openRoms[0];
    if (!targetRom) return;

    const slotBeforeCheck = this.slots[targetRom.id];
    this.slots[targetRom.id] = { status: 'checking', fileName: file.name };

    let result;
    try {
      result = await checkInputFile(file, this.hack, targetRom, this.allHacks);
    } catch {
      result = { accepted: false, problem: 'We couldn’t read this file', advice: 'Check that it still exists, then try again.' };
    }

    if (!result.accepted) {
      this.slots[targetRom.id] = { status: 'rejected', fileName: file.name, ...result };
      return;
    }

    const belongsElsewhere = result.romId !== targetRom.id;
    if (belongsElsewhere) this.slots[targetRom.id] = slotBeforeCheck;
    this.slots[result.romId] = { status: 'accepted', fileName: file.name, rom: result.rom, wasMoved: belongsElsewhere };
  }

  removeRom(romId) {
    if (this.phase === 'building') return;
    this.slots[romId] = EMPTY_SLOT;
    this.#returnToCollecting();
  }

  startOver() {
    this.#stopWorker();
    this.#emptySlots();
    this.#returnToCollecting();
  }

  cancelBuild() {
    this.#stopWorker();
    this.#returnToCollecting();
  }

  build() {
    if (!this.isReady || this.phase === 'building') return;
    this.#returnToCollecting();
    this.phase = 'building';
    this.progress = { step: 0, stepCount: 0, label: 'Starting the patcher' };
    this.secondsElapsed = 0;

    const startedAt = Date.now();
    this.#clock = setInterval(() => (this.secondsElapsed = Math.floor((Date.now() - startedAt) / 1000)), 1000);

    this.#worker = new Worker(new URL('./patcher.worker.js', import.meta.url), { type: 'module' });
    this.#worker.onmessage = ({ data }) => this.#onWorkerMessage(data);
    this.#worker.onerror = (event) => this.#fail(event.message || 'The patcher could not start.');
    this.#worker.postMessage({
      hackId: this.hack.id,
      roms: Object.fromEntries(this.hack.roms.map((rom) => [rom.id, this.slots[rom.id].rom])),
      pyodideUrl: new URL('pyodide/', document.baseURI).href
    });
  }

  async #onWorkerMessage(message) {
    if (message.type === 'progress') this.progress = message.progress;
    if (message.type === 'failed') this.#fail(message.details);
    if (message.type === 'done') {
      const isCorrect = await checkPatchedRom(message.patchedRom, this.hack.output);
      // The visitor may have cancelled while the checksum was being calculated
      if (this.phase !== 'building') return;
      if (!isCorrect) return this.#fail('The finished ROM does not match the released build.');
      this.#stopWorker();
      this.patchedRom = message.patchedRom;
      this.phase = 'done';
    }
  }

  #fail(details) {
    this.#stopWorker();
    this.failureDetails = details;
    this.phase = 'failed';
  }

  #stopWorker() {
    this.#worker?.terminate();
    this.#worker = null;
    clearInterval(this.#clock);
  }

  #returnToCollecting() {
    this.phase = 'collecting';
    this.patchedRom = null;
    this.failureDetails = '';
  }

  #emptySlots() {
    this.slots = Object.fromEntries(this.hack.roms.map((rom) => [rom.id, EMPTY_SLOT]));
  }
}
