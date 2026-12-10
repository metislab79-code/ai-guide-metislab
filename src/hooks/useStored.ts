import { useCallback, useRef, useSyncExternalStore } from 'react';
import { readStore, subscribeStore, writeStore } from '../utils/storage';

/** localStorage에 저장되는 상태. 새로고침·재접속 후에도 유지됩니다. */
export function useStored<T>(key: string, fallback: T) {
  const fb = useRef(fallback);
  const value = useSyncExternalStore(
    (fn) => subscribeStore(key, fn),
    () => readStore(key, fb.current),
  );
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const prev = readStore(key, fb.current);
      const v = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      return writeStore(key, v);
    },
    [key],
  );
  return [value, set] as const;
}
