<script>
  import RomSlot from './RomSlot.svelte';

  let { session, isDraggingFile } = $props();
</script>

<p>{session.hack.legalNote}</p>
{#each session.hack.roms as rom (rom.id)}
  <RomSlot {rom} {session} {isDraggingFile} />
{/each}
<p class="privacy">Your files stay on this device. Nothing is uploaded.</p>

<style>
  .privacy {
    font-size: 15px;
  }
</style>
