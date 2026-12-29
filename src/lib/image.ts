import type { Config } from '@imgly/background-removal';

const MAX_EDGE = 1400;

async function redraw(source: Blob, type: string, quality: number): Promise<Blob> {
  const bitmap = await createImageBitmap(source, { imageOrientation: 'from-image' });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas nicht verfügbar');
  if (type === 'image/jpeg') {
    // JPEG has no transparency
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Bild konnte nicht gespeichert werden'))),
      type,
      quality
    );
  });
}

export function shrinkPhoto(file: Blob): Promise<Blob> {
  return redraw(file, 'image/jpeg', 0.85);
}

function removalConfig(onProgress?: (text: string) => void): Config {
  return {
    model: 'isnet_quint8',
    output: { format: 'image/png' },
    progress: (key, current, total) => {
      if (!onProgress) return;
      if (key.startsWith('fetch:') && total > 0) {
        onProgress(`Modell wird geladen … ${Math.round((current / total) * 100)} %`);
      } else {
        onProgress('Foto wird freigestellt …');
      }
    }
  };
}

export async function cutOut(photo: Blob, onProgress?: (text: string) => void): Promise<Blob> {
  // Loaded on demand so that the app itself starts quickly
  const { removeBackground } = await import('@imgly/background-removal');
  const result = await removeBackground(photo, removalConfig(onProgress));
  return redraw(result, 'image/webp', 0.9);
}

export async function preloadModel(onProgress: (text: string) => void): Promise<void> {
  const { preload } = await import('@imgly/background-removal');
  await preload(removalConfig(onProgress));
}
