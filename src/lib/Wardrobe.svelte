<script module lang="ts">
  // Module state keeps the filters while an item is being edited
  let saved = { search: '', category: '', color: '', season: '', occasion: '' };
</script>

<script lang="ts">
  import ItemImage from './ItemImage.svelte';
  import { CATEGORIES, COLORS, OCCASIONS, SEASONS, itemTitle, type Item } from './model';

  let {
    items,
    onopen,
    onphoto
  }: {
    items: Item[];
    onopen: (item: Item) => void;
    onphoto: (file: File) => void;
  } = $props();

  let filters = $state({ ...saved });

  $effect(() => {
    saved = { ...filters };
  });

  const active = $derived(Object.values(filters).some(Boolean));

  const visible = $derived(
    items.filter((item) => {
      const text = [itemTitle(item), ...item.tags].join(' ').toLowerCase();
      return (
        text.includes(filters.search.trim().toLowerCase()) &&
        (!filters.category || item.category === filters.category) &&
        (!filters.color || item.color === filters.color) &&
        (!filters.season || (item.seasons as string[]).includes(filters.season)) &&
        (!filters.occasion || (item.occasions as string[]).includes(filters.occasion))
      );
    })
  );

  function picked(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (file) onphoto(file);
  }

  function reset() {
    filters = { search: '', category: '', color: '', season: '', occasion: '' };
  }
</script>

<div class="row">
  <label class="button primary">
    Fotografieren
    <input class="hidden" type="file" accept="image/*" capture="environment" onchange={picked} />
  </label>
  <label class="button">
    Foto importieren
    <input class="hidden" type="file" accept="image/*" onchange={picked} />
  </label>
</div>

{#if items.length === 0}
  <p class="empty">Dein Schrank ist noch leer. Fotografiere dein erstes Teil.</p>
{:else}
  <div class="filters">
    <input type="search" placeholder="Name oder Tag suchen" aria-label="Suchen" bind:value={filters.search} />
    <select aria-label="Kategorie" bind:value={filters.category}>
      <option value="">Alle Kategorien</option>
      {#each Object.entries(CATEGORIES) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
    <select aria-label="Farbe" bind:value={filters.color}>
      <option value="">Alle Farben</option>
      {#each Object.entries(COLORS) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
    <select aria-label="Saison" bind:value={filters.season}>
      <option value="">Jede Saison</option>
      {#each Object.entries(SEASONS) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
    <select aria-label="Anlass" bind:value={filters.occasion}>
      <option value="">Jeder Anlass</option>
      {#each Object.entries(OCCASIONS) as [key, label]}<option value={key}>{label}</option>{/each}
    </select>
    {#if active}<button type="button" onclick={reset}>Filter zurücksetzen</button>{/if}
  </div>

  <p class="count">{visible.length} von {items.length} Teilen</p>

  <ul class="grid">
    {#each visible as item (item.id)}
      <li>
        <button type="button" class="card" onclick={() => onopen(item)}>
          <span class="picture"><ItemImage blob={item.cutout ?? item.original} alt="" /></span>
          <span class="title">{itemTitle(item)}</span>
        </button>
      </li>
    {/each}
  </ul>
{/if}

<style>
  .filters {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
    gap: 0.75rem;
    margin-top: 1.25rem;
  }

  .count,
  .empty {
    opacity: 0.75;
  }

  .empty {
    margin-top: 3rem;
    text-align: center;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
    gap: 1rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .card {
    display: flex;
    flex-direction: column;
    width: 100%;
    padding: 0.5rem;
    gap: 0.5rem;
  }

  .picture {
    display: block;
    width: 100%;
    aspect-ratio: 1;
  }

  .title {
    overflow: hidden;
    max-width: 100%;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
