<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import * as echarts from 'echarts';
import { X_AXIS_TIMES, X_AXIS_LABELS, type Sector } from '../config/sectors';
import type { CachePayload } from '../utils/cache';

const props = defineProps<{
  sectors: Sector[];
  dataMap: Record<string, CachePayload>;
  visible: Record<string, boolean>;
  lastFetchAt: Date | null;
  lastFetchAtText: string;
  currentOf: (code: string) => number | null;
}>();

const chartEl = ref<HTMLElement | null>(null);
let chart: echarts.ECharts | null = null;

const findLastIndex = <T>(arr: T[], pred: (v: T) => boolean): number => {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (pred(arr[i])) return i;
  }
  return -1;
};

const layoutLabels = (
  labels: Array<{ sector: Sector; last: number | null }>,
  yMin: number,
  yMax: number
) => {
  const sorted = labels
    .filter((l) => l.last != null)
    .slice()
    .sort((a, b) => b.last! - a.last!);

  const items = sorted.map((l) => ({
    sector: l.sector,
    value: l.last!,
    finalY: l.last!,
  }));

  const range = yMax - yMin || 1;
  const minGap = range * 0.06;
  for (let i = 1; i < items.length; i++) {
    const prev = items[i - 1];
    const cur = items[i];
    if (prev.finalY - cur.finalY < minGap) {
      cur.finalY = prev.finalY - minGap;
      if (cur.finalY > yMax) cur.finalY = yMax;
    }
  }
  return items;
};

const ensureChart = () => {
  if (chart || !chartEl.value) return;
  chart = echarts.init(chartEl.value, null, { renderer: 'canvas' });
  window.addEventListener('resize', resizeChart);
};

const resizeChart = () => {
  chart?.resize();
};

const buildSeries = () => {
  const series: any[] = [];
  const labels: Array<{ sector: Sector; last: number | null }> = [];

  for (const s of props.sectors) {
    const data = props.dataMap[s.code];
    if (!data || !data.samples || !data.samples.length) {
      if (props.visible[s.code]) {
        series.push({
          name: s.name,
          type: 'line',
          showSymbol: false,
          data: [],
          lineStyle: { color: '#9ca3af' },
        });
        labels.push({ sector: s, last: null });
      }
      continue;
    }

    const byT = new Map(data.samples.map((x) => [x.t, x.main]));
    const arr = X_AXIS_TIMES.map((t) =>
      byT.has(t) ? +(byT.get(t)! / 1e8).toFixed(3) : null
    );
    const lastIdx = findLastIndex(arr, (v) => v != null);
    const lastVal = lastIdx >= 0 ? arr[lastIdx] : null;

    if (props.visible[s.code]) {
      series.push({
        name: s.name,
        type: 'line',
        showSymbol: false,
        smooth: 0.2,
        connectNulls: true,
        sampling: 'lttb',
        lineStyle: {
          width: 1.6,
          color: (lastVal ?? 0) >= 0 ? '#dc2626' : '#2563eb',
        },
        itemStyle: {
          color: (lastVal ?? 0) >= 0 ? '#dc2626' : '#2563eb',
        },
        emphasis: { focus: 'series', lineStyle: { width: 2.4 } },
        data: arr,
        markPoint: lastIdx >= 0
          ? {
              symbol: 'circle',
              symbolSize: 6,
              itemStyle: {
                color: (lastVal ?? 0) >= 0 ? '#dc2626' : '#2563eb',
                borderColor: '#fff',
                borderWidth: 1.5,
              },
              data: [{ coord: [lastIdx, lastVal!] }],
              animation: false,
              silent: true,
              z: 4,
            }
          : undefined,
      });
      labels.push({ sector: s, last: lastVal });
    }
  }
  return { series, labels };
};

const updateChart = () => {
  if (!chart) return;
  const { series, labels } = buildSeries();

  const allValues = series.flatMap((s) =>
    (s.data || []).filter((v: any) => v != null)
  );
  let yMax = allValues.length ? Math.max(...allValues) : 60;
  let yMin = allValues.length ? Math.min(...allValues) : -200;
  const pad = Math.max(5, (yMax - yMin) * 0.1);
  yMax = Math.ceil((yMax + pad) / 10) * 10;
  yMin = Math.floor((yMin - pad) / 10) * 10;

  const xLabelIdx = X_AXIS_LABELS.map((label) =>
    X_AXIS_TIMES.indexOf(label.replace(':', ''))
  );

  const placedLabels = layoutLabels(labels, yMin, yMax);

  const labelSeries = {
    name: '__labels__',
    type: 'scatter',
    xAxisIndex: 0,
    yAxisIndex: 0,
    symbolSize: 1,
    silent: true,
    animation: false,
    data: placedLabels.map((meta) => ({
      name: `${meta.sector.name} ${meta.value >= 0 ? '+' : ''}${meta.value.toFixed(1)}亿`,
      value: [X_AXIS_TIMES.length - 1, meta.finalY],
      _pos: meta.value >= 0 ? 'pos' : 'neg',
    })),
    labelLayout: { moveOverlap: 'shiftY' },
    label: {
      show: true,
      position: 'right',
      distance: 6,
      align: 'left',
      verticalAlign: 'middle',
      formatter: (params: any) => {
        return params.data._pos === 'pos'
          ? `{pos|${params.name}}`
          : `{neg|${params.name}}`;
      },
      rich: {
        pos: {
          color: '#b91c1c',
          backgroundColor: 'rgba(255,255,255,0.96)',
          borderColor: '#dc2626',
          borderWidth: 1,
          borderRadius: 6,
          padding: [3, 6],
          fontSize: 11,
          fontWeight: 600,
        },
        neg: {
          color: '#1d4ed8',
          backgroundColor: 'rgba(255,255,255,0.96)',
          borderColor: '#2563eb',
          borderWidth: 1,
          borderRadius: 6,
          padding: [3, 6],
          fontSize: 11,
          fontWeight: 600,
        },
      },
    },
    z: 100,
  };

  const allSeries = [...series, labelSeries];

  const option: echarts.EChartsOption = {
    backgroundColor: 'transparent',
    animation: false,
    grid: { left: 50, right: 110, top: 30, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        lineStyle: { color: '#94a3b8', opacity: 0.5 },
      },
      backgroundColor: 'rgba(255,255,255,0.96)',
      borderColor: '#e5e7eb',
      textStyle: { color: '#0f172a', fontSize: 12 },
      formatter: (params: any) => {
        if (!params || !params.length) return '';
        const head = `<div style="font-weight:600;margin-bottom:4px;">${params[0].axisValueLabel}</div>`;
        const rows = params
          .filter((p: any) => p.seriesName !== '__labels__' && p.value != null)
          .sort((a: any, b: any) => Math.abs(b.value) - Math.abs(a.value))
          .slice(0, 8)
          .map((p: any) => {
            const sign = p.value >= 0 ? '+' : '';
            const color = p.value >= 0 ? '#dc2626' : '#2563eb';
            return `<div style="display:flex;justify-content:space-between;gap:12px;">
              <span><span style="display:inline-block;width:8px;height:8px;border-radius:9999px;background:${color};margin-right:6px;"></span>${p.seriesName}</span>
              <span style="font-family:monospace;color:${color};">${sign}${p.value.toFixed(2)}亿</span>
            </div>`;
          })
          .join('');
        return head + rows;
      },
    },
    xAxis: {
      type: 'category',
      data: X_AXIS_TIMES.map((t) => `${t.slice(0, 2)}:${t.slice(2)}`),
      boundaryGap: false,
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisTick: { show: false },
      axisLabel: {
        color: '#64748b',
        fontSize: 11,
        formatter: (val: string, idx: number) =>
          xLabelIdx.includes(idx) ? val : '',
        interval: 0,
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      min: yMin,
      max: yMax,
      name: '亿元',
      nameTextStyle: { color: '#94a3b8', fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#64748b', fontSize: 11, formatter: '{value}' },
      splitLine: { lineStyle: { color: '#e5e7eb', type: 'dashed' } },
    },
    series: allSeries,
  };

  chart.setOption(option, { notMerge: true, lazyUpdate: false });
};

watch(
  () => [props.dataMap, props.visible],
  () => {
    updateChart();
  },
  { deep: true }
);

onMounted(async () => {
  await nextTick();
  ensureChart();
  updateChart();
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart);
  if (chart) {
    chart.dispose();
    chart = null;
  }
});
</script>

<template>
  <section data-testid="fund-chart" class="col-span-12 lg:col-span-8 glass rounded-2xl shadow-sm p-3 sm:p-4">
    <div class="flex items-center justify-between mb-2">
      <div class="flex items-center gap-3 text-xs text-slate-500">
        <span data-testid="legend-inflow" class="inline-flex items-center gap-1">
          <span class="inline-block w-2.5 h-2.5 rounded-full" style="background:#dc2626"></span>
          主力净流入
        </span>
        <span data-testid="legend-outflow" class="inline-flex items-center gap-1">
          <span class="inline-block w-2.5 h-2.5 rounded-full" style="background:#2563eb"></span>
          主力净流出
        </span>
        <span class="hidden sm:inline text-slate-400">· 累计金额(亿元) · 自 09:30 起</span>
      </div>
      <div data-testid="chart-last-fetch" class="text-[11px] text-slate-400">
        <span v-if="lastFetchAt">最近拉取: {{ lastFetchAtText }}</span>
        <span v-else>正在初始化…</span>
      </div>
    </div>
    <div ref="chartEl" data-testid="chart-box" class="w-full" style="height: 560px;"></div>

    <div class="mt-2 text-[11px] text-slate-400 leading-relaxed">
      数据来源：东方财富公开接口。本页仅作信息整理与可视化展示，不构成任何投资建议。投资有风险，入市需谨慎。
    </div>
  </section>
</template>
