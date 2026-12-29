import Dexie, { type EntityTable } from 'dexie';
import type { Item } from '../model';
import type { ClosetRepository } from './repository';

const db = new Dexie('destinys-closet') as Dexie & {
  items: EntityTable<Item, 'id'>;
};

db.version(1).stores({ items: 'id, createdAt' });

export const repository: ClosetRepository = {
  listItems: () => db.items.orderBy('createdAt').reverse().toArray(),
  async saveItem(item) {
    await db.items.put(item);
  },
  async deleteItem(id) {
    await db.items.delete(id);
  },
  async replaceAll(items) {
    await db.transaction('rw', db.items, async () => {
      await db.items.clear();
      await db.items.bulkAdd(items);
    });
  }
};
