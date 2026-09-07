import { compactHM, dateOf, todayStr } from './format';
import { getCache, setCache, type CachePayload } from './cache';

const API_KLINE_DELAY = 'https://push2delay.eastmoney.com/api/qt/stock/fflow/kline/get';
const API_KLINE = 'https://push2.eastmoney.com/api/qt/stock/fflow/kline/get';
const UT_TOKEN = 'b2884a393a59ad64002292a3e90d46a5';

const headers = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'application/json, text/plain, */*',
};

/** 拉取单个板块的分钟级资金流 */
export const fetchIntraday = async (code: string): Promise<string[] | null> => {
  const params = new URLSearchParams({
    secid: `90.${code}`,
    klt: '1',
    lmt: '300',
    fields1: 'f1,f2,f3,f7',
    fields2: 'f51,f52,f53,f54,f55,f56,f57,f58,f59,f60,f61,f62,f63,f64,f65',
    ut: UT_TOKEN,
    _: Date.now().toString(),
  });

  const tries = [
    { url: API_KLINE_DELAY, referer: 'https://data.eastmoney.com/bkzj/hy.html' },
    { url: API_KLINE, referer: 'https://quote.eastmoney.com/' },
  ];

  for (const t of tries) {
    try {
      const r = await fetch(`${t.url}?${params.toString()}`, {
        headers: { ...headers, Referer: t.referer },
      });
      if (!r.ok) continue;
      const j = await r.json();
      if (j?.data && Array.isArray(j.data.klines) && j.data.klines.length) {
        return j.data.klines;
      }
    } catch (e) {
      console.warn('[API] fetchIntraday error', t.url, e);
    }
  }
  return null;
};

/** 解析 klines 字符串数组 */
export const parseKlines = (
  klines: string[]
): CachePayload['samples'] => {
  const samples: CachePayload['samples'] = [];
  for (const line of klines) {
    const parts = line.split(',');
    if (parts.length < 6) continue;
    const t = compactHM(parts[0]);
    if (!t) continue;
    const main = parseFloat(parts[1]);
    const small = parseFloat(parts[2]);
    const mid = parseFloat(parts[3]);
    const big = parseFloat(parts[4]);
    const sup = parseFloat(parts[5]);
    samples.push({ t, main, small, mid, big, sup });
  }
  return samples;
};

/** 单个板块的拉取 + 缓存更新 */
export const pullOne = async (
  code: string,
  name: string
): Promise<CachePayload | null> => {
  const klines = await fetchIntraday(code);
  if (klines) {
    const samples = parseKlines(klines);
    const inferredDate = dateOf(klines[0]) || todayStr();
    const payload: CachePayload = {
      date: inferredDate,
      code,
      name,
      samples,
      updatedAt: new Date().toISOString(),
    };
    setCache(inferredDate, code, payload);
    return payload;
  }

  const cached = getCache(todayStr(), code);
  if (cached) return cached;
  return null;
};
