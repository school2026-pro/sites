import {useSyncExternalStore} from 'react';

/**
 * 画面は URL のハッシュ（#clubs など）で切り替える。旧サイトと同じ URL をそのまま使えるようにしている。
 *   #home / #teachers / #teachers/rankings/<項目> / #clubs / #clubs/quiz / #committees / #committees/quiz
 *   #day / #day/map / #day/map/<教室ID> / #voices / #saved / #about / #planner
 */
export type Page =
  | 'home' | 'teachers' | 'clubs' | 'committees' | 'voices' | 'about' | 'day' | 'planner' | 'saved';

export interface Route {
  page: Page;
  mode?: string;
  arg?: string;
}

const KNOWN: Page[] = ['teachers', 'clubs', 'committees', 'voices', 'about', 'day', 'planner', 'saved'];

export function parseRoute(hash: string): Route {
  let route = decodeURIComponent(hash.replace(/^#/, '')) || 'home';
  if (route === 'home-activities' || route === 'main') route = 'home';
  if (route === 'rankings') route = 'teachers/rankings';
  const [page, mode, arg] = route.split('/');
  return KNOWN.includes(page as Page) ? {page: page as Page, mode, arg} : {page: 'home'};
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};

export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash, () => '');
  return parseRoute(hash);
}

export const go = (hash: string) => {
  if (window.location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else window.location.hash = hash;
};
