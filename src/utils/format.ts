export const pad2 = (n: number): string => String(n).padStart(2, '0');

export const todayStr = (d = new Date()): string =>
  `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

export const timeStr = (d = new Date()): string =>
  `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;

export const timeHHMM = (d = new Date()): string =>
  `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;

export const compactHM = (raw: string): string | null => {
  if (!raw) return null;
  const m = raw.match(/(\d{2}):(\d{2})/);
  return m ? m[1] + m[2] : null;
};

export const dateOf = (raw: string): string | null => {
  if (!raw) return null;
  const m = raw.match(/(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
};

export const safeJSON = <T>(v: string | null, fallback: T): T => {
  try {
    return JSON.parse(v ?? '') as T;
  } catch {
    return fallback;
  }
};

export const formatYi = (yuan: number | null): string => {
  if (yuan == null) return '--';
  const yi = yuan / 1e8;
  const sign = yi >= 0 ? '+' : '';
  return sign + yi.toFixed(1) + '亿';
};

export const todayLabel = (): string => {
  const d = new Date();
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()];
  return `${d.getMonth() + 1}月${d.getDate()}日 星期${week}`;
};
