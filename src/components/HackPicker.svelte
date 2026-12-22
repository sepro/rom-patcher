<script>
  let { hacks, selectedHack } = $props();
</script>

<nav aria-label="Hacks">
  {#each hacks as hack (hack.id)}
    <a href="#{hack.id}" aria-current={hack === selectedHack ? 'page' : undefined}>
      <img src={hack.thumbnail} alt="" class={{ 'dixie-tint': hack.thumbnailIsGreyscale }} />
      <span>
        <strong>{hack.name}</strong>
        {hack.requirement}
        <small>{hack === selectedHack ? '✓ Selected' : `Version ${hack.version}`}</small>
      </span>
    </a>
  {/each}
</nav>

<style>
  nav {
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  a {
    display: flex;
    align-items: center;
    gap: 16px;
    padding-right: 16px;
    border: 3px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
    text-decoration: none;
  }

  a:hover strong {
    text-decoration: underline;
  }

  a[aria-current] {
    background: var(--highlight);
  }

  a[aria-current] small {
    font-weight: 700;
  }

  img {
    width: 124px;
  }

  strong,
  small {
    display: block;
  }

  strong {
    font-size: 19px;
    line-height: 1.25;
  }

  small {
    font-size: 15px;
  }
</style>
