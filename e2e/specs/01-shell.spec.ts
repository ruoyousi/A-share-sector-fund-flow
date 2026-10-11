/**
 * A 组：应用外壳
 * 覆盖：标题、状态/时钟/日期指示、图表容器、板块面板、Tab 存在与默认激活
 * describe/it/expect/browser 为 WDIO 运行时注入的全局，无需 import。
 */
import { openApp, textOf, countOf, textsOf } from '../helpers/e2e';

describe('A. 应用外壳', () => {
  beforeEach(async () => {
    await openApp();
  });

  it('A1: 页面标题包含「板块资金流向」', async () => {
    const title = await textOf('app-header');
    expect(title).toContain('板块资金流向');
  });

  it('A2: 状态指示 / 时钟 / 日期三枚徽章存在且非空', async () => {
    await expect(await $('[data-testid="status-indicator"]')).toBeDisplayed();
    await expect(await $('[data-testid="clock-now"]')).toBeDisplayed();
    await expect(await $('[data-testid="data-date"]')).toBeDisplayed();

    // 状态文案取实际值（实时/加载中/连接异常其一），仅断言非空
    const status = await textOf('status-indicator');
    expect(status.length).toBeGreaterThan(0);
  });

  it('A3: 图表区与图例存在，主力净流入/净流出可见', async () => {
    await expect(await $('[data-testid="fund-chart"]')).toBeDisplayed();
    expect(await textOf('legend-inflow')).toContain('主力净流入');
    expect(await textOf('legend-outflow')).toContain('主力净流出');
  });

  it('A4: 板块面板存在，三个分类 Tab 齐全且「行业板块」默认激活', async () => {
    await expect(await $('[data-testid="sector-list-panel"]')).toBeDisplayed();

    for (const id of ['sector-tab-industry', 'sector-tab-concept', 'sector-tab-region']) {
      await expect(await $(`[data-testid="${id}"]`)).toBeDisplayed();
    }

    // 默认激活行业：该 Tab 带激活态样式类 border-b-2 border-rose-500
    const active = await browser.execute(() => {
      const el = document.querySelector('[data-testid="sector-tab-industry"]');
      return el?.classList.contains('border-rose-500') ?? false;
    });
    expect(active).toBe(true);
  });

  it('A5: 默认行业 Tab 下列表渲染出板块项', async () => {
    await expect(await $('[data-testid="sector-list"]')).toBeDisplayed();
    const names = await textsOf('[data-testid="sector-list"] li [class*="truncate"]');
    expect(names.length).toBeGreaterThan(0);
    // 通信设备为行业板块 fixture 首项
    expect(names[0]).toContain('通信设备');
  });
});
