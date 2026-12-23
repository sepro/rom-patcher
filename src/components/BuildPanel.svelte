<script>
  import { saveFile } from '../lib/saveFile.js';
  import BuildProgress from './BuildProgress.svelte';
  import WaitDialog from './WaitDialog.svelte';

  let { session } = $props();

  let isWaitDialogOpen = $state(false);
  const hack = $derived(session.hack);

  function startBuild() {
    // A quick build would be done before anyone could read the message
    isWaitDialogOpen = Boolean(hack.longBuildDuration);
    session.build();
  }
</script>

{#if session.phase === 'collecting'}
  {#if session.isReady}
    <button class="action" onclick={startBuild}>Build my ROM</button>
  {:else}
    <button class="action" disabled>Finish step 2 first</button>
  {/if}
  <p>{hack.buildNote}</p>
{:else if session.phase === 'building'}
  <div class="status">
    <BuildProgress {session} />
    <p>Keep this tab open.</p>
    <button class="text-button" onclick={() => session.cancelBuild()}>Cancel</button>
  </div>
{:else if session.phase === 'done'}
  <div class="status">
    <strong role="status">✓ Verified: identical to the released build</strong>
    <button class="action download" onclick={() => saveFile(session.patchedRom, hack.output.fileName)}>
      Download {hack.output.fileName}
    </button>
    <p>{hack.playNote}</p>
    <button class="text-button" onclick={() => session.startOver()}>Start over</button>
  </div>
{:else}
  <div class="status">
    <strong role="alert">✕ The build didn’t work, so there is nothing to download</strong>
    <p>Your ROMs are fine and still loaded. Try once more. If it fails again, please report the details below.</p>
    <button class="action" onclick={startBuild}>Try again</button>
    <details>
      <summary>Technical details</summary>
      <pre>{session.failureDetails}</pre>
    </details>
  </div>
{/if}

{#if isWaitDialogOpen && session.phase === 'building'}
  <WaitDialog {session} onclose={() => (isWaitDialogOpen = false)} />
{/if}

<style>
  .status {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  strong {
    font-size: 20px;
    line-height: 1.3;
  }

  .action {
    width: 100%;
    min-height: 84px;
    padding: 8px 12px;
    border: 0;
    background: var(--cover);
    color: #ffffff;
    font-family: var(--headline-font);
    font-size: 30px;
    line-height: 1.2;
  }

  .action.download {
    background: var(--accent);
    font-size: 27px;
  }

  .action:not(:disabled):hover {
    filter: brightness(1.12);
  }

  .action:disabled {
    background: #d9d9d9;
    color: #4a4a4a;
  }

  summary {
    padding-block: 10px;
    cursor: pointer;
  }

  pre {
    max-height: 240px;
    margin: 0;
    padding: 12px;
    overflow: auto;
    background: #eeeeee;
    font-size: 14px;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
</style>
