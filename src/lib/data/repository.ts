import type { Item } from '../model';

// The UI only talks to this interface, so an online database can be added later.
export interface ClosetRepository {
  listItems(): Promise<Item[]>;
  saveItem(item: Item): Promise<void>;
  deleteItem(id: string): Promise<void>;
  /** Replaces the whole wardrobe in one step: either everything or nothing changes. */
  replaceAll(items: Item[]): Promise<void>;
}
