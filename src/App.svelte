<script>
  import BuildPanel from './components/BuildPanel.svelte';
  import Cover from './components/Cover.svelte';
  import DixieFeature from './components/DixieFeature.svelte';
  import HackPicker from './components/HackPicker.svelte';
  import ParkFeature from './components/ParkFeature.svelte';
  import RomSlots from './components/RomSlots.svelte';
  import Step from './components/Step.svelte';
  import { hacks } from './hacks/hacks.js';
  import { PatchSession } from './lib/PatchSession.svelte.js';

  // Both sessions stay alive, so switching hacks never throws away files or a running build
  const sessions = Object.fromEntries(hacks.map((hack) => [hack.id, new PatchSession(hack, hacks)]));
  const findHackInUrl = () => hacks.find((hack) => hack.id === location.hash.slice(1)) ?? hacks[0];

  let hack = $state.raw(findHackInUrl());
  let isDraggingFile = $state(false);
  const session = $derived(sessions[hack.id]);
  const isBuilding = $derived(Object.values(sessions).some(({ phase }) => phase === 'building'));

  // Lets visitors wait in another tab and still see when their ROM is ready
  const tabStatuses = { building: 'Building… ', done: '✓ Ready: ', failed: '✕ Failed: ' };
  const tabStatus = $derived(tabStatuses[session.phase] ?? '');

  // Without this, a file dropped next to a slot would replace the page
  function acceptDrag(event) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    isDraggingFile = true;
  }

  function addDroppedFiles(event) {
    if (!event.dataTransfer?.types.includes('Files')) return;
    event.preventDefault();
    isDraggingFile = false;
    const slotId = event.target.closest?.('[data-rom-slot]')?.dataset.romSlot;
    session.addFiles([...event.dataTransfer.files], slotId);
  }

  function stopDrag(event) {
    const leftWindow = event.relatedTarget === null;
    if (leftWindow) isDraggingFile = false;
  }

  function confirmLeaving(event) {
    if (isBuilding) event.preventDefault();
  }
</script>

<svelte:head><title>{tabStatus}{hack.name} | ROM Patcher</title></svelte:head>

<svelte:window
  onhashchange={() => (hack = findHackInUrl())}
  onbeforeunload={confirmLeaving}
  ondragover={acceptDrag}
  ondragleave={stopDrag}
  ondrop={addDroppedFiles}
/>

<!-- Prints the grey Game Boy screenshots in pink ink, one colour for each of the four shades -->
<svg width="0" height="0" class="visually-hidden" aria-hidden="true">
  <filter id="dixie-tint" color-interpolation-filters="sRGB">
    <feComponentTransfer>
      <feFuncR type="discrete" tableValues="0.227 0.761 1 1" />
      <feFuncG type="discrete" tableValues="0.051 0.141 0.604 0.957" />
      <feFuncB type="discrete" tableValues="0.247 0.431 0.753 0.839" />
    </feComponentTransfer>
  </filter>
</svg>

<div data-hack={hack.id}>
  <Cover {hack} />

  <main>
    <div class="band workflow">
      <div class="steps">
        <Step number={1} title="Pick your hack">
          <HackPicker {hacks} selectedHack={hack} />
        </Step>
        <Step number={2} title={hack.roms.length > 1 ? 'Drop in your ROMs' : 'Drop in your ROM'}>
          <RomSlots {session} {isDraggingFile} />
        </Step>
        <Step number={3} title="Build and play">
          <BuildPanel {session} />
        </Step>
      </div>
    </div>

    <section class="band feature">
      {#if hack.id === 'dixie'}
        <DixieFeature />
      {:else}
        <ParkFeature />
      {/if}
    </section>
  </main>

  <footer class="band"><p>{hack.disclaimer}</p></footer>
</div>

<style>
  .workflow {
    padding-block: 34px 44px;
  }

  .steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
    gap: 36px 44px;
  }

  .feature {
    padding-block: 48px 52px;
    background: var(--feature);
    color: var(--feature-ink);
  }

  footer {
    padding-block: 18px;
    background: var(--highlight);
    font-size: 15px;
  }
</style>
