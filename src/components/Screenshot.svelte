<script>
  let { src, caption, isGreyscale = false } = $props();
</script>

<figure>
  <div class="frame"><img {src} alt="" loading="lazy" class={{ 'dixie-tint': isGreyscale }} /></div>
  <figcaption>{caption}</figcaption>
</figure>

<style>
  figure {
    min-width: 0;
    margin: 0;
  }

  .frame {
    border: 6px solid #ffffff;
  }

  img {
    width: 100%;
    aspect-ratio: 160 / 144;
  }

  figcaption {
    padding-top: 8px;
    font-weight: 700;
  }
</style>
