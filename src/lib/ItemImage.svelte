<script lang="ts">
  let { blob, alt }: { blob: Blob; alt: string } = $props();
  let url = $state('');

  $effect(() => {
    const next = URL.createObjectURL(blob);
    url = next;
    return () => URL.revokeObjectURL(next);
  });
</script>

{#if url}
  <img src={url} {alt} />
{/if}

<style>
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
</style>
