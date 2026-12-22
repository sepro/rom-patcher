<script>
  import jump from '../../patches/dkl-dixie-release/docs/screenshots/jump.png';
  import swim from '../../patches/dkl-dixie-release/docs/screenshots/swim.png';
  import dixiePortrait from '../assets/dixie-portrait.png';
  import Screenshot from './Screenshot.svelte';
</script>

<div class="feature">
  <img src={dixiePortrait} alt="Dixie Kong from the new title screen" class="portrait pixel-art" />
  <div class="story">
    <h2>What Dixie brings along</h2>
    <ul>
      <li>Hold B in the air for a slow, steerable glide.</li>
      <li>On the ground, B does her twirl attack.</li>
      <li>New title screen, game-over screen and DK coins.</li>
      <li>Tag-team play still works: press Select to swap Kongs.</li>
    </ul>
    <div class="screenshots">
      <Screenshot src={jump} caption="Jump" isGreyscale />
      <Screenshot src={swim} caption="Swim" isGreyscale />
    </div>
  </div>
</div>

<style>
  .feature {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 30px 40px;
  }

  .portrait {
    flex: 0 1 300px;
    width: 300px;
  }

  .story {
    display: flex;
    flex: 1 1 560px;
    flex-direction: column;
    gap: 26px;
    min-width: 0;
  }

  h2 {
    font-size: clamp(36px, 4.6vw, 56px);
  }

  ul {
    display: grid;
    gap: 8px;
    margin: 0;
    padding-left: 20px;
    font-size: 19px;
  }

  .screenshots {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
    gap: 24px;
  }
</style>
