<script>
  import { formatSize } from '../lib/gameBoyRom.js';

  let { rom, session, isDraggingFile } = $props();

  const slot = $derived(session.slots[rom.id]);
  const isOpen = $derived(slot.status === 'empty' || slot.status === 'rejected');
  const inputId = $derived(`file-${rom.id}`);

  function addChosenFiles(event) {
    session.addFiles([...event.currentTarget.files], rom.id);
    // Lets the visitor choose the same file again after fixing it
    event.currentTarget.value = '';
  }
</script>

<div class={['slot', slot.status, { 'drop-target': isDraggingFile && isOpen }]} data-rom-slot={rom.id}>
  {#if isOpen}
    <input
      class="file-input visually-hidden"
      type="file"
      id={inputId}
      accept=".gb,.gbc,.bin,.zip"
      multiple={session.hack.roms.length > 1}
      onchange={addChosenFiles}
    />
  {/if}

  {#if slot.status === 'empty'}
    <label for={inputId}>
      <strong>{rom.name}</strong>
      <span>Drop the .gb file here, or <u>choose a file</u></span>
    </label>
  {:else if slot.status === 'rejected'}
    <label for={inputId}>
      <span role="alert">
        <strong>✕ {slot.problem}</strong>
        <span class="advice">{slot.advice}</span>
        <span class="file-name">Your file: {slot.fileName}</span>
      </span>
      <u class="retry">Choose another file</u>
    </label>
  {:else if slot.status === 'checking'}
    <div class="content" role="status">
      <strong>{rom.name}</strong>
      <span>Checking {slot.fileName}…</span>
    </div>
  {:else}
    <div class="content">
      <strong>{rom.name}</strong>
      <span class="file-name" role="status">✓ {slot.fileName} verified</span>
      {#if slot.wasMoved}<span>We put this one in the right slot for you.</span>{/if}
      <details>
        <summary>What we checked</summary>
        <p>✓ Size: {formatSize(rom.size)}<br />✓ SHA-1: {rom.sha1}</p>
      </details>
      {#if session.phase !== 'building'}
        <button class="text-button" onclick={() => session.removeRom(rom.id)}>
          Remove<span class="visually-hidden"> {rom.name}</span>
        </button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .slot {
    position: relative;
    border: 3px solid var(--ink);
    background: var(--paper);
  }

  .slot.empty {
    border-style: dashed;
    background: var(--highlight);
  }

  .slot.rejected {
    background: var(--error);
    color: #ffffff;
  }

  .slot.drop-target {
    outline: 4px solid var(--accent);
    outline-offset: 3px;
  }

  label,
  .content {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-height: 90px;
    padding: 14px 16px;
  }

  label {
    cursor: pointer;
  }

  .advice,
  .rejected .file-name {
    display: block;
    margin-top: 4px;
  }

  .file-name,
  details p {
    overflow-wrap: anywhere;
  }

  .retry {
    margin-top: 6px;
    font-weight: 700;
  }

  summary {
    padding-block: 6px;
    cursor: pointer;
  }

  details p {
    font-size: 15px;
  }
</style>
