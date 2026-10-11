<script setup lang="ts">
import { ref, computed } from 'vue';
import { formatYi } from '../utils/format';
import { SECTOR_CATEGORIES, SECTOR_MAP, type Sector, type SectorCategory } from '../config/sectors';

const props = defineProps<{
  allSectors: Sector[];
  visible: Record<string, boolean>;
  currentOf: (code: string) => number | null;
  colorOf: (s: Sector) => string;
  valueClass: (s: Sector) => string;
  rowClass: (s: Sector) => string;
  toggleVisible: (code: string) => void;
}>();

const activeTab = ref<SectorCategory>('industry');
const searchText = ref('');

const currentSectors = computed(() => {
  const list = SECTOR_MAP[activeTab.value] || [];
  const keyword = searchText.value.trim().toLowerCase();
  if (!keyword) return list;
  return list.filter(
    (s) =>
      s.name.toLowerCase().includes(keyword) || s.code.toLowerCase().includes(keyword)
  );
});
</script>

<template>
  <aside
    data-testid="sector-list-panel"
    class="col-span-12 lg:col-span-4 glass rounded-2xl shadow-sm p-3 sm:p-4 flex flex-col"
    style="min-height: 560px;"
  >
    <div class="flex gap-1 mb-2 border-b border-slate-200">
      <button
        v-for="cat in SECTOR_CATEGORIES"
        :key="cat.key"
        :data-testid="'sector-tab-' + cat.key"
        type="button"
        @click="activeTab = cat.key"
        class="px-3 py-1.5 text-xs font-medium transition-colors -mb-px"
        :class="activeTab === cat.key
          ? 'border-b-2 border-rose-500 text-rose-600'
          : 'text-slate-500 hover:text-slate-700'"
      >
        {{ cat.label }}
      </button>
    </div>

    <div class="relative mb-2">
      <input
        v-model="searchText"
        data-testid="sector-search"
        type="text"
        placeholder="搜索板块名称..."
        class="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 bg-white/80 focus:outline-none focus:ring-2 focus:ring-rose-400/50 focus:border-rose-400 transition placeholder:text-slate-400"
      />
      <span
        v-if="searchText"
        data-testid="sector-search-clear"
        class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer text-lg leading-none"
        @click="searchText = ''"
      >&times;</span>
    </div>

    <ul data-testid="sector-list" class="flex-1 overflow-auto scroll-thin pr-1 space-y-1.5">
      <li v-for="s in currentSectors" :key="s.code">
        <button
          type="button"
          :data-testid="'sector-item-' + s.code"
          @click="toggleVisible(s.code)"
          class="w-full text-left label-pill rounded-lg border px-2.5 py-2 flex items-center justify-between"
          :class="rowClass(s)"
        >
          <span class="flex items-center gap-2 min-w-0">
            <span
              class="w-2 h-6 rounded-sm flex-shrink-0"
              :style="{ background: colorOf(s) }"
            ></span>
            <span class="text-[13px] font-medium text-slate-700 truncate" :title="s.name">{{ s.name }}</span>
            <svg v-if="!visible[s.code]" class="w-4 h-4 text-slate-400 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
              <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          </span>
          <span class="font-mono text-[13px] tabular-nums whitespace-nowrap" :class="valueClass(s)">
            {{ currentOf(s.code) == null ? '--' : formatYi(currentOf(s.code)) }}
          </span>
        </button>
      </li>
    </ul>

    <div class="mt-3 pt-3 border-t border-slate-200/70 text-[11px] text-slate-400">
      <div>· 数据在本地浏览器缓存 3 天</div>
    </div>
  </aside>
</template>
