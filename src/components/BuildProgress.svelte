<script>
  import dixieFlying from '../assets/dixie-flying.png';
  import parkExplorer from '../assets/park-explorer.png';

  let { session } = $props();

  const runners = { dixie: dixieFlying, 'jurassic-park': parkExplorer };
  const progress = $derived(session.progress);
  const percentage = $derived(progress.stepCount ? Math.round((progress.step / progress.stepCount) * 100) : 4);
  const elapsedTime = $derived(
    `${Math.floor(session.secondsElapsed / 60)}:${String(session.secondsElapsed % 60).padStart(2, '0')}`
  );
</script>

<div class="progress">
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
    <img src={runners[session.hack.id]} alt="" class="pixel-art" style:left="{percentage * 0.84}%" />
  </div>
  <p>{progress.stepCount ? `Step ${progress.step} of ${progress.stepCount}, ` : ''}{elapsedTime} so far</p>
</div>

<style>
  .progress {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  strong {
    font-size: 20px;
    line-height: 1.3;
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
</style>
