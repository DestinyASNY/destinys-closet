<script lang="ts">
  import Backup from './lib/Backup.svelte';
  import Camera from './lib/Camera.svelte';
  import { repository } from './lib/data';
  import ItemEditor from './lib/ItemEditor.svelte';
  import type { Item } from './lib/model';
  import Wardrobe from './lib/Wardrobe.svelte';

  type View =
    | { name: 'wardrobe' }
    | { name: 'backup' }
    | { name: 'camera' }
    | { name: 'editor'; item?: Item; photo?: File };

  let view = $state.raw<View>({ name: 'wardrobe' });
  let items = $state.raw<Item[]>([]);
  let loaded = $state(false);
  let failed = $state(false);
  let online = $state(navigator.onLine);

  async function refresh() {
    try {
      items = await repository.listItems();
      loaded = true;
    } catch (cause) {
      console.error(cause);
      failed = true;
    }
  }

  refresh();
  // Asks the browser not to evict the wardrobe when space runs low
  navigator.storage?.persist?.();

  // A history entry per screen makes the Android back button work
  history.replaceState(null, '');

  function open(next: View) {
    if (view.name === 'wardrobe') history.pushState(null, '');
    view = next;
  }

  function back() {
    history.back();
  }

  async function onpopstate() {
    view = { name: 'wardrobe' };
    await refresh();
  }
</script>

<svelte:window {onpopstate} ononline={() => (online = true)} onoffline={() => (online = false)} />

<header>
  <h1>Destiny's Closet</h1>
  {#if !online}<span class="offline">Offline</span>{/if}
  {#if view.name === 'wardrobe'}
    <button type="button" onclick={() => open({ name: 'backup' })}>Sicherung</button>
  {:else}
    <button type="button" onclick={back}>Zurück</button>
  {/if}
</header>

<main>
  {#if failed}
    <p class="error">Der Speicher kann nicht geöffnet werden. Bitte starte die App neu.</p>
  {:else if view.name === 'editor'}
    <ItemEditor item={view.item} photo={view.photo} ondone={back} />
  {:else if view.name === 'camera'}
    <Camera onphoto={(photo) => open({ name: 'editor', photo })} />
  {:else if view.name === 'backup'}
    <Backup {items} onchanged={refresh} />
  {:else if loaded}
    <Wardrobe
      {items}
      onopen={(item) => open({ name: 'editor', item })}
      oncamera={() => open({ name: 'camera' })}
      onphoto={(photo) => open({ name: 'editor', photo })}
    />
  {/if}
</main>

<style>
  header {
    display: flex;
    align-items: center;
    gap: 1rem;
    padding: 1rem;
    padding-top: max(1rem, env(safe-area-inset-top));
  }

  h1 {
    flex: 1;
    margin: 0;
    font-size: 1.6rem;
  }

  main {
    max-width: 75rem;
    margin: 0 auto;
    padding: 0 1rem max(2rem, env(safe-area-inset-bottom));
  }

  .offline {
    padding: 0.25rem 0.75rem;
    border-radius: 999px;
    background: #f3e0cf;
    color: #6a3412;
  }
</style>
