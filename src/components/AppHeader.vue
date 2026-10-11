<script setup lang="ts">
import { todayLabel } from '../utils/format';
import type { Status } from '../composables/useFundFlow';

defineProps<{
  status: Status;
  statusLabel: string;
  nowText: string;
  dataDate: string;
  lastFetchAtText: string;
  lastFetchAt: Date | null;
}>();
</script>

<template>
  <header data-testid="app-header" class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-4">
    <div>
      <h1 class="text-2xl sm:text-3xl font-bold grad-text leading-tight">
        {{ todayLabel() }} · 板块资金流向
      </h1>
      <p class="text-sm text-slate-500 mt-1">看清主力动向 · 自 09:30 起累计 · 5 秒刷新</p>
    </div>

    <div class="flex items-center gap-2 self-start sm:self-end">
      <div data-testid="status-indicator" class="glass rounded-xl px-3 py-2 flex items-center gap-2 shadow-sm">
        <span class="pulse-dot" :class="{ idle: status !== 'live', err: status === 'error' }"></span>
        <span class="text-sm font-medium">{{ statusLabel }}</span>
      </div>
      <div data-testid="clock-now" class="glass rounded-xl px-3 py-2 flex items-center gap-2 shadow-sm">
        <span class="text-sm font-mono">{{ nowText }}</span>
      </div>
      <div data-testid="data-date" class="glass rounded-xl px-3 py-2 flex items-center gap-2 shadow-sm">
        <span class="text-sm font-mono">{{ dataDate }}</span>
      </div>
    </div>
  </header>
</template>
