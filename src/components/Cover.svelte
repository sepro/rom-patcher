<script>
  import dixieHelicopter from '../../patches/dkl-dixie-release/docs/screenshots/helicopter.png';
  import dixieTitle from '../../patches/dkl-dixie-release/docs/screenshots/title.png';
  import parkLogo from '../../patches/jurassic-park-dx/docs/01_title_logo.png';
  import parkMenu from '../../patches/jurassic-park-dx/docs/02_title_menu.png';

  let { hack } = $props();

  const covers = {
    dixie: {
      headline: 'She flies with her hair. Diddy can wait on the bench.',
      introduction:
        'Dixie Edition puts Dixie Kong in Donkey Kong Land, with new moves, a new title screen and her helicopter spin.',
      prints: [
        { src: dixieTitle, alt: 'New title screen with Rambi, Donkey Kong and Dixie Kong' },
        { src: dixieHelicopter, alt: 'Dixie gliding over the jungle with her helicopter spin' }
      ]
    },
    'jurassic-park': {
      headline: 'Welcome back to the park. Now in colour.',
      introduction:
        'Jurassic Park DX turns the 1993 Game Boy game into a Game Boy Color version, with every screen and level recoloured in natural tones.',
      prints: [
        { src: parkLogo, alt: 'Jurassic Park title logo in colour' },
        { src: parkMenu, alt: 'Title menu inside the open jaws of a dinosaur' }
      ]
    }
  };
  const cover = $derived(covers[hack.id]);
</script>

<header class="band">
  <div class="masthead">
    <p class="logo">ROM PATCHER</p>
    <p class="tagline">Two fan hacks, built from your own cartridges, right here in your browser.</p>
  </div>
  <div class="story">
    <div class="words">
      <h1>{cover.headline}</h1>
      <p>{cover.introduction}</p>
    </div>
    <div class="prints">
      {#each cover.prints as print (print.src)}
        <div class="print"><img src={print.src} alt={print.alt} class={{ 'dixie-tint': hack.thumbnailIsGreyscale }} /></div>
      {/each}
    </div>
  </div>
</header>

<style>
  header {
    padding-top: 26px;
    overflow: hidden;
    background: var(--cover);
    color: #ffffff;
  }

  .masthead {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px 30px;
  }

  .logo {
    color: var(--highlight);
    font-family: var(--headline-font);
    font-size: clamp(56px, 10vw, 128px);
    line-height: 0.95;
    transform: skewX(-8deg);
    transform-origin: 0 100%;
  }

  .tagline {
    max-width: 30ch;
    margin-bottom: 10px;
    font-size: 19px;
  }

  .story {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 36px;
    padding-block: 30px 48px;
  }

  .words {
    flex: 1 1 340px;
    min-width: 0;
  }

  .words p {
    max-width: 46ch;
    margin-top: 18px;
    font-size: 19px;
  }

  h1 {
    font-size: clamp(38px, 5vw, 60px);
  }

  .prints {
    display: flex;
    flex: 1 1 min(480px, 100%);
    align-items: flex-start;
    min-width: 0;
    padding: 10px;
  }

  .print {
    width: 51%;
    border: 8px solid #ffffff;
    transform: rotate(-4deg);
  }

  .print + .print {
    margin: 60px 0 0 -2%;
    transform: rotate(3deg);
  }

  .print img {
    width: 100%;
  }
</style>
