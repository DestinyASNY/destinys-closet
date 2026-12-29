<script lang="ts">
  // Taking the picture inside the app avoids switching to the camera app,
  // which makes Chrome run out of memory on some Android devices.
  let { onphoto }: { onphoto: (file: File) => void } = $props();

  let video: HTMLVideoElement;
  let facing = $state<'environment' | 'user'>('environment');
  let ready = $state(false);
  let error = $state('');

  $effect(() => {
    const facingMode = facing;
    let stream: MediaStream | undefined;
    let closed = false;
    ready = false;
    error = '';

    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: { ideal: facingMode }, width: { ideal: 1920 }, height: { ideal: 1440 } }
        });
        // The screen may have been left while the permission prompt was open
        if (closed) return stop();
        video.srcObject = stream;
        await video.play();
      } catch (cause) {
        if (closed) return;
        console.error(cause);
        error =
          'Die Kamera kann nicht gestartet werden. Erlaube den Kamerazugriff oder gehe zurück und nutze „Foto importieren“.';
      }
    }

    function stop() {
      stream?.getTracks().forEach((track) => track.stop());
    }

    start();
    return () => {
      closed = true;
      stop();
    };
  });

  function shoot() {
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    ready = false;
    canvas.toBlob(
      (blob) => {
        if (blob) onphoto(new File([blob], 'foto.jpg', { type: blob.type }));
        else error = 'Das Foto konnte nicht aufgenommen werden.';
      },
      'image/jpeg',
      0.92
    );
  }
</script>

<!-- svelte-ignore a11y_media_has_caption -->
<video bind:this={video} playsinline muted onplaying={() => (ready = true)}></video>

{#if error}<p class="error" role="alert">{error}</p>{/if}

<div class="row">
  <button type="button" class="primary" disabled={!ready} onclick={shoot}>Auslösen</button>
  <button type="button" onclick={() => (facing = facing === 'user' ? 'environment' : 'user')}>
    Kamera wechseln
  </button>
</div>

<style>
  video {
    display: block;
    width: 100%;
    height: 65dvh;
    margin-bottom: 1rem;
    border-radius: 1rem;
    background: #000;
    object-fit: contain;
  }

  .row {
    justify-content: center;
  }
</style>
