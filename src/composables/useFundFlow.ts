import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { SECTORS, DEFAULT_VISIBLE_CODES, POLL_INTERVAL_MS, type Sector } from '../config/sectors';
import { todayStr, timeHHMM } from '../utils/format';
import { sweepCache, getCache, saveVisible, loadVisible, type CachePayload } from '../utils/cache';
import { pullOne } from '../utils/api';

export type Status = 'init' | 'live' | 'idle' | 'error';

export const useFundFlow = () => {
  const sectors = ref<Sector[]>(SECTORS.map((s) => ({ ...s })));
  const dataMap = reactive<Record<string, CachePayload>>({});
  const visible = reactive<Record<string, boolean>>({});
  const status = ref<Status>('init');
  const lastFetchAt = ref<Date | null>(null);
  const dataDate = ref(todayStr());

  let pollTimer: ReturnType<typeof setInterval> | null = null;

  const savedVisible = loadVisible();
  if (savedVisible) {
    SECTORS.forEach((s) => {
      visible[s.code] = savedVisible.includes(s.code);
    });
  } else {
    SECTORS.forEach((s) => {
      visible[s.code] = DEFAULT_VISIBLE_CODES.has(s.code);
    });
  }

  const statusLabel = computed(() => {
    switch (status.value) {
      case 'live':
        return '实时拉取中';
      case 'idle':
        return '非交易时段';
      case 'error':
        return '接口异常';
      default:
        return '初始化';
    }
  });

  const lastFetchAtText = computed(() => {
    if (!lastFetchAt.value) return '';
    return timeHHMM(lastFetchAt.value);
  });

  const currentOf = (code: string): number | null => {
    const d = dataMap[code];
    if (!d || !d.samples || !d.samples.length) return null;
    return d.samples[d.samples.length - 1].main;
  };

  const colorOf = (s: Sector): string => {
    const v = currentOf(s.code);
    if (v == null) return '#9ca3af';
    return v >= 0 ? '#dc2626' : '#2563eb';
  };

  const valueClass = (s: Sector): string => {
    const v = currentOf(s.code);
    if (v == null) return 'text-slate-400';
    return v >= 0 ? 'text-rose-600' : 'text-blue-600';
  };

  const rowClass = (s: Sector): string => {
    const base = 'border-slate-200 bg-white';
    if (visible[s.code]) return base;
    return 'border-slate-200 bg-slate-50 opacity-60';
  };

  const toggleVisible = (code: string): void => {
    visible[code] = !visible[code];
    if (!visible[code]) {
      delete dataMap[code];
    } else {
      const cached = getCache(todayStr(), code);
      if (cached) dataMap[code] = cached;
    }
    const selected = sectors.value.filter((s) => visible[s.code]).map((s) => s.code);
    saveVisible(selected);
  };

  const pullAll = async (): Promise<void> => {
    let liveCount = 0;
    const visibleSectors = sectors.value.filter((s) => visible[s.code]);
    for (const s of visibleSectors) {
      try {
        const data = await pullOne(s.code, s.name);
        if (data) {
          dataMap[s.code] = data;
          if (data.samples && data.samples.length) liveCount++;
        }
      } catch (e) {
        console.warn('[pull] sector failed', s.code, e);
      }
    }
    lastFetchAt.value = new Date();
    dataDate.value = Object.values(dataMap)[0]?.date || todayStr();
    status.value = liveCount > 0 ? 'live' : 'idle';
  };

  onMounted(() => {
    const removed = sweepCache();
    if (removed > 0) console.info(`[Cache] swept ${removed} stale keys`);

    for (const s of sectors.value) {
      if (visible[s.code]) {
        const cached = getCache(todayStr(), s.code);
        if (cached) dataMap[s.code] = cached;
      }
    }
    dataDate.value = Object.values(dataMap)[0]?.date || todayStr();

    pullAll();
    pollTimer = setInterval(pullAll, POLL_INTERVAL_MS);
  });

  onBeforeUnmount(() => {
    if (pollTimer) clearInterval(pollTimer);
  });

  return {
    sectors,
    dataMap,
    visible,
    status,
    statusLabel,
    lastFetchAt,
    lastFetchAtText,
    dataDate,
    currentOf,
    colorOf,
    valueClass,
    rowClass,
    toggleVisible,
    pullAll,
  };
};
