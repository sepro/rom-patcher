<script>
  let { number, title, children } = $props();
</script>

<section>
  <h2><span class="number">{number}</span> {title}</h2>
  {@render children()}
</section>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: 18px;
    min-width: 0;
  }

  h2 {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 32px;
  }

  .number {
    color: var(--accent);
    font-size: 88px;
    line-height: 1;
  }
</style>
