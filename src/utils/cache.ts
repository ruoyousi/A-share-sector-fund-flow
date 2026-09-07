import { todayStr, safeJSON } from './format';

const KEY_PREFIX = 'fundflow_';
const CACHE_TTL_DAYS = 3;

export interface CachePayload {
  date: string;
  code: string;
  name: string;
  samples: Array<{
    t: string;
    main: number;
    small: number;
    mid: number;
    big: number;
    sup: number;
  }>;
  updatedAt: string;
}

const keyFor = (date: string, code: string): string => `${KEY_PREFIX}${date}_${code}`;

/** 清理过期缓存 */
export const sweepCache = (): number => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - CACHE_TTL_DAYS);
  const cutoffStr = todayStr(cutoff);
  const toRemove: string[] = [];

  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(KEY_PREFIX)) {
      const m = k.match(/^fundflow_(\d{4}-\d{2}-\d{2})_/);
      if (m && m[1] < cutoffStr) toRemove.push(k);
    }
  }

  toRemove.forEach((k) => localStorage.removeItem(k));
  return toRemove.length;
};

/** 获取缓存 */
export const getCache = (date: string, code: string): CachePayload | null => {
  return safeJSON(localStorage.getItem(keyFor(date, code)), null);
};

/** 设置缓存 */
export const setCache = (date: string, code: string, payload: CachePayload): void => {
  try {
    localStorage.setItem(keyFor(date, code), JSON.stringify(payload));
  } catch (e) {
    console.warn('[Cache] set failed', e);
  }
};

/** 列出某日所有缓存板块的 code */
export const listCodesForDate = (date: string): string[] => {
  const prefix = `${KEY_PREFIX}${date}_`;
  const codes: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) codes.push(k.slice(prefix.length));
  }
  return codes;
};

const VISIBLE_KEY = 'fundflow_visible';

/** 保存选中的板块 */
export const saveVisible = (codes: string[]): void => {
  try {
    localStorage.setItem(VISIBLE_KEY, JSON.stringify(codes));
  } catch (e) {
    console.warn('[Cache] saveVisible failed', e);
  }
};

/** 加载选中的板块，无缓存返回 null */
export const loadVisible = (): string[] | null => {
  return safeJSON(localStorage.getItem(VISIBLE_KEY), null);
};
