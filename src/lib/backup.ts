import { strFromU8, strToU8, unzipSync, zipSync, type Zippable } from 'fflate';
import { CATEGORIES, COLORS, OCCASIONS, SEASONS, type Item } from './model';

const APP_ID = 'destinys-closet';
const FORMAT_VERSION = 1;

interface ImageRef {
  file: string;
  type: string;
}

type StoredItem = Omit<Item, 'original' | 'cutout'> & {
  original: ImageRef;
  cutout?: ImageRef;
};

export async function createBackup(items: Item[]): Promise<Blob> {
  const files: Zippable = {};

  async function addImage(name: string, blob: Blob): Promise<ImageRef> {
    // Images are already compressed, so they are only stored (level 0)
    files[name] = [new Uint8Array(await blob.arrayBuffer()), { level: 0 }];
    return { file: name, type: blob.type };
  }

  const stored: StoredItem[] = [];
  for (const item of items) {
    const { original, cutout, ...data } = item;
    stored.push({
      ...data,
      original: await addImage(`images/${item.id}-original`, original),
      cutout: cutout ? await addImage(`images/${item.id}-cutout`, cutout) : undefined
    });
  }

  const manifest = {
    app: APP_ID,
    version: FORMAT_VERSION,
    exportedAt: new Date().toISOString(),
    items: stored
  };
  files['backup.json'] = strToU8(JSON.stringify(manifest, null, 2));

  return new Blob([zipSync(files) as Uint8Array<ArrayBuffer>], { type: 'application/zip' });
}

const isKeyOf = (object: object, key: unknown): boolean =>
  typeof key === 'string' && Object.hasOwn(object, key);

const isListOf = (object: object, list: unknown): boolean =>
  Array.isArray(list) && list.every((key) => isKeyOf(object, key));

function isValid(item: StoredItem): boolean {
  return (
    typeof item?.id === 'string' &&
    typeof item.name === 'string' &&
    isKeyOf(CATEGORIES, item.category) &&
    (item.color === '' || isKeyOf(COLORS, item.color)) &&
    isListOf(SEASONS, item.seasons) &&
    isListOf(OCCASIONS, item.occasions) &&
    Array.isArray(item.tags) &&
    item.tags.every((tag) => typeof tag === 'string') &&
    Number.isFinite(item.createdAt) &&
    Number.isFinite(item.updatedAt)
  );
}

/** Reads and checks the whole file. Throws before anything is changed. */
export async function readBackup(file: Blob): Promise<Item[]> {
  const broken = new Error('Die Datei ist keine gültige Sicherung von Destiny’s Closet.');
  let files: Record<string, Uint8Array>;
  let manifest: { app?: string; version?: number; items?: StoredItem[] };
  try {
    files = unzipSync(new Uint8Array(await file.arrayBuffer()));
    manifest = JSON.parse(strFromU8(files['backup.json']));
  } catch {
    throw broken;
  }
  if (manifest.app !== APP_ID || !Array.isArray(manifest.items)) throw broken;
  if (manifest.version !== FORMAT_VERSION) {
    throw new Error('Diese Sicherung stammt aus einer anderen Version der App.');
  }

  function image(ref: ImageRef): Blob {
    const bytes = files[ref?.file];
    if (!bytes) throw broken;
    return new Blob([bytes as Uint8Array<ArrayBuffer>], { type: ref.type });
  }

  return manifest.items.map((stored) => {
    if (!isValid(stored)) throw broken;
    const { original, cutout, ...data } = stored;
    return { ...data, original: image(original), cutout: cutout ? image(cutout) : undefined };
  });
}
