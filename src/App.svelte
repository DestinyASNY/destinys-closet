<script lang="ts">
  let online = $state(navigator.onLine);

  $effect(() => {
    const update = () => {
      online = navigator.onLine;
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  });
</script>

<main>
  <h1>Destiny's Closet</h1>
  <p class="lead">Dein digitaler Kleiderschrank</p>
  <p class={['status', !online && 'offline']}>
    {online ? 'Verbindung: online' : 'Verbindung: offline'}
  </p>
</main>

<style>
  main {
    min-height: 100dvh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    padding: 2rem;
    padding-top: max(2rem, env(safe-area-inset-top));
    padding-bottom: max(2rem, env(safe-area-inset-bottom));
    text-align: center;
  }

  h1 {
    font-size: clamp(2rem, 6vw, 3.5rem);
    font-weight: 600;
    margin: 0;
  }

  .lead {
    font-size: clamp(1.1rem, 3vw, 1.5rem);
    margin: 0;
    opacity: 0.8;
  }

  .status {
    margin: 1.5rem 0 0;
    padding: 0.5rem 1rem;
    border-radius: 999px;
    background: #d9eedb;
    color: #1f4a22;
    font-size: 1rem;
  }

  .status.offline {
    background: #f3e0cf;
    color: #6a3412;
  }
</style>
