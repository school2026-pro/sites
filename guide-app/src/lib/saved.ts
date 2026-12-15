import {useSyncExternalStore} from 'react';
import {SCHOOL_DATA} from '../data/school-data.js';

/**
 * 気になるリスト（部活・委員会をそれぞれ3件までメモ）。
 * このブラウザの localStorage だけに保存し、名前や診断の回答は保存しない。旧サイトと同じキーを使う。
 */
const KEY = 'school-guide-interests-v1';
const LIMIT = 3;
const all = [...SCHOOL_DATA.clubs, ...SCHOOL_DATA.committees];
export const groupOf = (id: string) => (SCHOOL_DATA.clubs.some((x) => x.id === id) ? 'clubs' : 'committees');

let ids: string[] = [];
export let isPersistent = true;
try {
  const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
  if (Array.isArray(saved)) {
    for (const id of saved) {
      if (typeof id === 'string' && all.some((x) => x.id === id) && !ids.includes(id) &&
        ids.filter((x) => groupOf(x) === groupOf(id)).length < LIMIT) ids.push(id);
    }
  }
} catch {
  isPersistent = false;
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function useSaved(): string[] {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => listeners.delete(cb)),
    () => ids,
  );
}

/** 追加・削除する。上限に達して追加できなかったときは false */
export function toggleSaved(id: string): {ok: boolean; added: boolean; name: string} {
  const item = all.find((x) => x.id === id);
  const name = item?.name ?? '';
  const active = ids.includes(id);
  if (!active && ids.filter((x) => groupOf(x) === groupOf(id)).length >= LIMIT) {
    return {ok: false, added: false, name};
  }
  ids = active ? ids.filter((x) => x !== id) : [...ids, id];
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    isPersistent = false;
  }
  emit();
  return {ok: true, added: !active, name};
}

export const SAVE_LIMIT = LIMIT;
