<script>
  import dixieFlying from '../assets/dixie-flying.png';
  import parkExplorer from '../assets/park-explorer.png';
  import { saveFile } from '../lib/saveFile.js';

  let { session } = $props();

  const runners = { dixie: dixieFlying, 'jurassic-park': parkExplorer };
  const hack = $derived(session.hack);
  const progress = $derived(session.progress);
  const percentage = $derived(progress.stepCount ? Math.round((progress.step / progress.stepCount) * 100) : 4);
  const elapsedTime = $derived(
    `${Math.floor(session.secondsElapsed / 60)}:${String(session.secondsElapsed % 60).padStart(2, '0')}`
  );
</script>

{#if session.phase === 'collecting'}
  {#if session.isReady}
    <button class="action" onclick={() => session.build()}>Build my ROM</button>
  {:else}
    <button class="action" disabled>Finish step 2 first</button>
  {/if}
  <p>{hack.buildNote}</p>
{:else if session.phase === 'building'}
  <div class="status">
    <strong role="status">{progress.label}</strong>
    <div
      class="track"
      role="progressbar"
      aria-label="Build progress"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow={percentage}
    >
      <!-- The runner needs room at the end of the track -->
      <div class="bar" style:width="{percentage * 0.84}%"></div>
      <img src={runners[hack.id]} alt="" class="pixel-art" style:left="{percentage * 0.84}%" />
    </div>
    <p>
      {#if progress.stepCount}Step {progress.step} of {progress.stepCount}, {/if}{elapsedTime} so far. Keep this tab open.
    </p>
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
    <button class="action" onclick={() => session.build()}>Try again</button>
    <details>
      <summary>Technical details</summary>
      <pre>{session.failureDetails}</pre>
    </details>
  </div>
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

  .track {
    position: relative;
    height: 54px;
    border: 3px solid var(--ink);
  }

  .bar {
    height: 100%;
    background: repeating-linear-gradient(110deg, var(--stripe-light) 0 18px, var(--stripe-dark) 18px 36px);
    background-size: 200% 100%;
    transition: width 0.4s;
  }

  .track img {
    position: absolute;
    bottom: 2px;
    height: 44px;
    transition: left 0.4s;
    animation: bob 0.6s steps(2, jump-none) infinite alternate;
  }

  /* One step can take minutes, the movement shows that the build has not stopped */
  @keyframes bob {
    to {
      transform: translateY(-4px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .bar,
    .track img {
      animation: none;
      transition: none;
    }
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
