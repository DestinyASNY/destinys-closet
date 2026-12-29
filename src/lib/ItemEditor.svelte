<script lang="ts">
  import { untrack } from 'svelte';
  import { repository } from './data';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import ItemImage from './ItemImage.svelte';
  import { cutOut, shrinkPhoto } from './image';
  import { CATEGORIES, COLORS, OCCASIONS, SEASONS, type Category, type Item } from './model';

  let {
    item,
    photo,
    ondone
  }: {
    item?: Item;
    photo?: File;
    ondone: () => void;
  } = $props();

  // The editor works on a copy; the props never change while it is open
  const start = untrack(() => item);
  let name = $state(start?.name ?? '');
  let category = $state<Category | ''>(start?.category ?? '');
  let color = $state(start?.color ?? '');
  let seasons = $state([...(start?.seasons ?? [])]);
  let occasions = $state([...(start?.occasions ?? [])]);
  let tags = $state(start?.tags.join(', ') ?? '');
  let original = $state.raw<Blob | undefined>(start?.original);
  let cutout = $state.raw<Blob | undefined>(start?.cutout);

  let status = $state('');
  let error = $state('');
  let busy = $state(false);
  let saving = $state(false);
  let confirmDelete = $state(false);
  // Results of an outdated or skipped run are ignored
  let run = 0;

  async function separate() {
    if (!original) return;
    const current = ++run;
    busy = true;
    error = '';
    status = 'Foto wird freigestellt …';
    try {
      const result = await cutOut(original, (text) => {
        if (current === run) status = text;
      });
      if (current === run) cutout = result;
    } catch (cause) {
      console.error(cause);
      if (current === run) {
        error = 'Freistellen nicht möglich. Beim ersten Mal wird Internet gebraucht. Du kannst das Teil trotzdem speichern.';
      }
    } finally {
      if (current === run) busy = false;
    }
  }

  function skip() {
    run++;
    busy = false;
  }

  async function load(file: File) {
    busy = true;
    status = 'Foto wird geladen …';
    try {
      original = await shrinkPhoto(file);
    } catch (cause) {
      console.error(cause);
      busy = false;
      error = 'Dieses Bild kann nicht gelesen werden.';
      return;
    }
    await separate();
  }

  $effect(() => {
    untrack(() => {
      if (photo) load(photo);
    });
    return () => {
      run++;
    };
  });

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (!original || !category) return;
    saving = true;
    error = '';
    const now = Date.now();
    try {
      await repository.saveItem({
        id: start?.id ?? crypto.randomUUID(),
        name: name.trim(),
        category,
        color,
        seasons: [...seasons],
        occasions: [...occasions],
        tags: [...new Set(tags.split(',').map((tag) => tag.trim()).filter(Boolean))],
        original,
        cutout,
        createdAt: start?.createdAt ?? now,
        updatedAt: now
      });
      ondone();
    } catch (cause) {
      console.error(cause);
      error = 'Speichern fehlgeschlagen. Ist noch genug Speicherplatz frei?';
      saving = false;
    }
  }

  async function remove() {
    confirmDelete = false;
    if (!start) return;
    await repository.deleteItem(start.id);
    ondone();
  }
</script>

<div class="editor">
  <section>
    <div class="picture">
      {#if cutout ?? original}
        <ItemImage blob={(cutout ?? original)!} alt="Foto des Teils" />
      {/if}
    </div>
    <div aria-live="polite">
      {#if busy}<p>{status}</p>{/if}
      {#if error}<p class="error">{error}</p>{/if}
    </div>
    <div class="row">
      {#if busy && original}
        <button type="button" onclick={skip}>Ohne Freistellen weiter</button>
      {:else if cutout}
        <button type="button" onclick={() => (cutout = undefined)}>Original verwenden</button>
      {:else if original}
        <button type="button" onclick={separate}>Freistellen</button>
      {/if}
    </div>
  </section>

  <form onsubmit={save}>
    <label class="field">
      Name
      <input type="text" bind:value={name} placeholder="z. B. Blaue Jeans" />
    </label>
    <label class="field">
      Kategorie
      <select bind:value={category} required>
        <option value="" disabled>Bitte wählen</option>
        {#each Object.entries(CATEGORIES) as [key, label]}<option value={key}>{label}</option>{/each}
      </select>
    </label>
    <label class="field">
      Farbe
      <select bind:value={color}>
        <option value="">Keine Angabe</option>
        {#each Object.entries(COLORS) as [key, label]}<option value={key}>{label}</option>{/each}
      </select>
    </label>
    <fieldset>
      <legend>Saison</legend>
      {#each Object.entries(SEASONS) as [key, label]}
        <label class="chip"><input type="checkbox" value={key} bind:group={seasons} /> {label}</label>
      {/each}
    </fieldset>
    <fieldset>
      <legend>Anlass</legend>
      {#each Object.entries(OCCASIONS) as [key, label]}
        <label class="chip"><input type="checkbox" value={key} bind:group={occasions} /> {label}</label>
      {/each}
    </fieldset>
    <label class="field">
      Tags (mit Komma trennen)
      <input type="text" bind:value={tags} placeholder="z. B. Lieblingsteil, gestreift" />
    </label>
    <div class="row">
      <button type="submit" class="primary" disabled={busy || saving || !original}>Speichern</button>
      <button type="button" onclick={ondone}>Abbrechen</button>
      {#if start}
        <button type="button" class="danger" onclick={() => (confirmDelete = true)}>Löschen</button>
      {/if}
    </div>
  </form>
</div>

{#if confirmDelete}
  <ConfirmDialog
    message="Dieses Teil wirklich löschen?"
    confirmLabel="Löschen"
    onconfirm={remove}
    oncancel={() => (confirmDelete = false)}
  />
{/if}

<style>
  .editor {
    display: grid;
    gap: 1.5rem;
  }

  @media (orientation: landscape) and (min-width: 700px) {
    .editor {
      grid-template-columns: 1fr 1fr;
      align-items: start;
    }
  }

  .picture {
    height: min(55dvh, 30rem);
    padding: 0.5rem;
    border-radius: 1rem;
    background: #fff;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
</style>
