<script>
  import island from '../../patches/jurassic-park-dx/docs/03_info_island.png';
  import velociraptor from '../../patches/jurassic-park-dx/docs/04_info_velociraptor.png';
  import briefing from '../../patches/jurassic-park-dx/docs/05_briefing.png';
  import mainGate from '../../patches/jurassic-park-dx/docs/06_main_gate.png';
  import stampedeIntro from '../../patches/jurassic-park-dx/docs/07_stampede_intro.png';
  import stampede from '../../patches/jurassic-park-dx/docs/08_stampede.png';
  import highlands from '../../patches/jurassic-park-dx/docs/09_highlands.png';
  import visitorCenter from '../../patches/jurassic-park-dx/docs/10_visitor_center.png';
  import river from '../../patches/jurassic-park-dx/docs/11_river.png';
  import jungle from '../../patches/jurassic-park-dx/docs/12_jungle_dinos.png';
  import Screenshot from './Screenshot.svelte';

  const highlights = [
    { src: stampedeIntro, caption: 'Stampede intro' },
    { src: velociraptor, caption: 'Velociraptor file' }
  ];
  const tour = [
    { src: island, caption: 'Island map' },
    { src: briefing, caption: 'Mission briefing' },
    { src: mainGate, caption: 'Main gate' },
    { src: stampede, caption: 'Stampede' },
    { src: highlands, caption: 'Highlands' },
    { src: visitorCenter, caption: 'Visitor center' },
    { src: river, caption: 'River' },
    { src: jungle, caption: 'Jungle dinosaurs' }
  ];
</script>

<div class="feature">
  <div class="introduction">
    <h2>A tour of the park</h2>
    <ul>
      <li>Every screen and level is recoloured.</li>
      <li>It still runs on an original Game Boy.</li>
      <li>It works in emulators and on flash carts.</li>
    </ul>
  </div>
  <div class="highlights">
    {#each highlights as screenshot (screenshot.src)}<Screenshot {...screenshot} />{/each}
  </div>
  <div class="tour">
    {#each tour as screenshot (screenshot.src)}<Screenshot {...screenshot} />{/each}
  </div>
</div>

<style>
  .feature {
    display: grid;
    gap: 30px;
  }

  .introduction,
  .highlights {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(400px, 100%), 1fr));
    align-items: center;
    gap: 24px;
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

  .tour {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 30px 24px;
  }

  @media (max-width: 800px) {
    .tour {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px 14px;
    }
  }
</style>
