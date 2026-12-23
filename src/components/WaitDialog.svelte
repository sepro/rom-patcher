<script>
  import BuildProgress from './BuildProgress.svelte';

  let { session, onclose } = $props();

  // Only showModal() keeps keyboard focus inside and closes on Escape
  const openAsModal = (dialog) => dialog.showModal();
</script>

<dialog aria-labelledby="wait-title" {onclose} {@attach openAsModal}>
  <h2 id="wait-title">Hang on, this takes {session.hack.longBuildDuration}</h2>
  <p>
    <strong>Leave this browser tab open until your ROM is ready.</strong> Closing or reloading it stops the build.
    Keep your device awake too.
  </p>
  <BuildProgress {session} />
  <p>The bar stands still for minutes at the sprites. That’s normal while the clock runs.</p>
  <div class="buttons">
    <!-- svelte-ignore a11y_autofocus -->
    <button class="confirm" autofocus onclick={onclose}>OK, I’ll wait</button>
    <button class="text-button" onclick={() => session.cancelBuild()}>Cancel the build</button>
  </div>
</dialog>

<style>
  dialog {
    width: min(560px, 100% - 32px);
    max-height: calc(100dvh - 32px);
    padding: clamp(20px, 5vw, 32px);
    border: 6px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
  }

  dialog[open] {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  dialog::backdrop {
    background: rgb(16 16 16 / 70%);
  }

  h2 {
    flex: none;
    margin: calc(-1 * clamp(20px, 5vw, 32px));
    margin-bottom: 0;
    padding: 18px clamp(20px, 5vw, 32px);
    background: var(--highlight);
    font-size: clamp(28px, 6vw, 36px);
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 24px;
    /* Stays in reach on screens too small for the whole message */
    position: sticky;
    bottom: calc(-1 * clamp(20px, 5vw, 32px));
    margin-bottom: calc(-1 * clamp(20px, 5vw, 32px));
    padding-block: 12px clamp(20px, 5vw, 32px);
    background: var(--paper);
  }

  .confirm {
    min-height: 56px;
    padding: 8px 24px;
    border: 0;
    background: var(--cover);
    color: #ffffff;
    font-family: var(--headline-font);
    font-size: 22px;
  }

  .confirm:hover {
    filter: brightness(1.12);
  }
</style>
