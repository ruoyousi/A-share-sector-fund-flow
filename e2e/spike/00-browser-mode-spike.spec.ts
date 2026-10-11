/**
 * Browser Mode Spike 验证
 * 目标：验证 WDIO + Tauri Service 在纯 Chrome 下能加载本应用、读 DOM、定位 data-testid。
 */
import { openApp, countOf } from '../helpers/e2e';

describe('Spike: Browser Mode 可行性验证', () => {
  it('S1: 页面挂载后 DOM 结构可读', async () => {
    await openApp();
    const probe = await browser.execute(() => ({
      title: document.querySelector('[data-testid="app-header"]')?.textContent ?? '',
      tabCount: document.querySelectorAll('[data-testid^="sector-tab-"]').length,
      canvasCount: document.querySelectorAll('[data-testid="chart-box"] canvas').length,
    }));
    expect(probe.title).toContain('板块资金流向');
    expect(probe.tabCount).toBe(3);
    expect(probe.canvasCount).toBeGreaterThan(0);
  });

  it('S2: data-testid 锚点齐全（本用例依赖的关键定位器）', async () => {
    await openApp();
    for (const tid of [
      'app-root',
      'app-header',
      'status-indicator',
      'clock-now',
      'data-date',
      'fund-chart',
      'legend-inflow',
      'legend-outflow',
      'chart-box',
      'sector-list-panel',
      'sector-tab-industry',
      'sector-tab-concept',
      'sector-tab-region',
      'sector-search',
      'sector-list',
    ]) {
      const n = await countOf(`[data-testid="${tid}"]`);
      expect(n).toBe(1);
    }
  });
});
