import { KEYS } from '../utils/storage';
import { useStored } from './useStored';
import type { ContentType } from './useContent';

export type Bookmark = { type: ContentType; id: string; title: string; savedAt: string };

export function useBookmarks() {
  const [list, set] = useStored<Bookmark[]>(KEYS.bookmarks, []);
  const has = (type: ContentType, id: string) => list.some((b) => b.type === type && b.id === id);
  const remove = (type: ContentType, id: string) => set((prev) => prev.filter((b) => !(b.type === type && b.id === id)));
  /** 저장/해제를 바꾸고, 저장된 상태가 되면 true */
  const toggle = (type: ContentType, id: string, title: string) => {
    const on = has(type, id);
    if (on) remove(type, id);
    else set((prev) => [{ type, id, title, savedAt: new Date().toISOString() }, ...prev]);
    return !on;
  };
  return { list, has, toggle, remove };
}
