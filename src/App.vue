<script setup lang="ts">
import AppHeader from './components/AppHeader.vue';
import FundFlowChart from './components/FundFlowChart.vue';
import SectorList from './components/SectorList.vue';
import { useClock } from './composables/useClock';
import { useFundFlow } from './composables/useFundFlow';

const { nowText } = useClock();

const {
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
} = useFundFlow();
</script>

<template>
  <div data-testid="app-root" class="min-h-screen px-4 sm:px-6 py-5 max-w-[1280px] mx-auto">
    <AppHeader
      :status="status"
      :status-label="statusLabel"
      :now-text="nowText"
      :data-date="dataDate"
      :last-fetch-at-text="lastFetchAtText"
      :last-fetch-at="lastFetchAt"
    />

    <main class="grid grid-cols-12 gap-4">
      <FundFlowChart
        :sectors="sectors"
        :data-map="dataMap"
        :visible="visible"
        :last-fetch-at="lastFetchAt"
        :last-fetch-at-text="lastFetchAtText"
        :current-of="currentOf"
      />

      <SectorList
        :all-sectors="sectors"
        :visible="visible"
        :current-of="currentOf"
        :color-of="colorOf"
        :value-class="valueClass"
        :row-class="rowClass"
        :toggle-visible="toggleVisible"
      />
    </main>
  </div>
</template>
