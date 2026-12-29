<script lang="ts">
  import { createBackup, readBackup } from './backup';
  import ConfirmDialog from './ConfirmDialog.svelte';
  import { repository } from './data';
  import { preloadModel } from './image';
  import type { Item } from './model';

  let { items, onchanged }: { items: Item[]; onchanged: () => Promise<void> } = $props();

  let message = $state('');
  let error = $state('');
  let busy = $state(false);
  let pending = $state.raw<Item[] | undefined>();
  let confirmClear = $state(false);
  let persisted = $state<boolean | undefined>();

  $effect(() => {
    navigator.storage?.persisted?.().then((value) => (persisted = value));
  });

  async function work(task: () => Promise<string>) {
    busy = true;
    message = '';
    error = '';
    try {
      message = await task();
    } catch (cause) {
      console.error(cause);
      error = cause instanceof Error ? cause.message : 'Das hat nicht geklappt.';
    } finally {
      busy = false;
    }
  }

  const exportFile = () =>
    work(async () => {
      const blob = await createBackup(items);
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `destinys-closet-${new Date().toLocaleDateString('sv-SE')}.zip`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      return `Sicherung mit ${items.length} Teilen erstellt. Die Datei liegt bei deinen Downloads.`;
    });

  function picked(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    work(async () => {
      const read = await readBackup(file);
      if (items.length > 0) {
        pending = read;
        return '';
      }
      return restore(read);
    });
  }

  async function restore(read: Item[]) {
    await repository.replaceAll(read);
    await onchanged();
    return `${read.length} Teile wiederhergestellt.`;
  }

  function confirmImport() {
    const read = pending;
    pending = undefined;
    if (read) work(() => restore(read));
  }

  function clear() {
    confirmClear = false;
    work(async () => {
      await repository.replaceAll([]);
      await onchanged();
      return 'Alle Daten wurden gelöscht.';
    });
  }

  const preload = () =>
    work(async () => {
      await preloadModel((text) => (message = text));
      return 'Freistellen ist jetzt auch ohne Internet bereit.';
    });
</script>

<section>
  <h2>Sicherung</h2>
  <p>Eine Datei mit allen Teilen und Fotos. Lege sie zum Aufbewahren in OneDrive ab.</p>
  <div class="row">
    <button type="button" class="primary" disabled={busy || items.length === 0} onclick={exportFile}>
      Exportieren
    </button>
    <label class="button">
      Importieren
      <input class="hidden" type="file" accept=".zip,application/zip" disabled={busy} onchange={picked} />
    </label>
  </div>
</section>

<div aria-live="polite">
  {#if message}<p>{message}</p>{/if}
  {#if error}<p class="error">{error}</p>{/if}
</div>

<section>
  <h2>Freistellen ohne Internet</h2>
  <p>Lädt das Modell einmalig herunter (rund 60 MB, am besten im WLAN). Deine Fotos bleiben auf dem Gerät.</p>
  <button type="button" disabled={busy} onclick={preload}>Modell jetzt laden</button>
</section>

<section>
  <h2>Daten löschen</h2>
  <button type="button" class="danger" disabled={busy || items.length === 0} onclick={() => (confirmClear = true)}>
    Alle Teile löschen
  </button>
</section>

<section>
  <h2>Info</h2>
  <p>
    Dauerhafter Speicher:
    {persisted === undefined ? 'unbekannt' : persisted ? 'zugesagt' : 'nicht zugesagt, bitte regelmäßig sichern'}
  </p>
  <p>
    Freie Software unter der AGPL-3.0.
    <a href="https://github.com/DestinyASNY/destinys-closet" target="_blank" rel="noreferrer">Quellcode</a>
  </p>
</section>

{#if pending}
  <ConfirmDialog
    message={`Der Import ersetzt deine ${items.length} vorhandenen Teile durch ${pending.length} Teile aus der Datei.`}
    confirmLabel="Ersetzen"
    onconfirm={confirmImport}
    oncancel={() => (pending = undefined)}
  />
{/if}

{#if confirmClear}
  <ConfirmDialog
    message={`Wirklich alle ${items.length} Teile und Fotos löschen? Ohne Sicherung sind sie verloren.`}
    confirmLabel="Alles löschen"
    onconfirm={clear}
    oncancel={() => (confirmClear = false)}
  />
{/if}

<style>
  section {
    margin-bottom: 2rem;
  }
</style>
