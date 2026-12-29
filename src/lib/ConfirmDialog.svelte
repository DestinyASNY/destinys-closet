<script lang="ts">
  let {
    message,
    confirmLabel,
    onconfirm,
    oncancel
  }: {
    message: string;
    confirmLabel: string;
    onconfirm: () => void;
    oncancel: () => void;
  } = $props();

  let dialog: HTMLDialogElement;

  $effect(() => {
    dialog.showModal();
  });
</script>

<dialog bind:this={dialog} {oncancel}>
  <p>{message}</p>
  <div class="row">
    <button type="button" onclick={oncancel}>Abbrechen</button>
    <button type="button" class="danger" onclick={onconfirm}>{confirmLabel}</button>
  </div>
</dialog>

<style>
  dialog {
    max-width: min(30rem, 90vw);
    border: 0;
    border-radius: 1rem;
    padding: 1.5rem;
    color: inherit;
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 45%);
  }
</style>
