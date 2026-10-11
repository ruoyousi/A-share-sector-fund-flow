/**
 * C 组：资金流图表
 * 覆盖：ECharts canvas 渲染、图表容器尺寸
 */
import { openApp, textOf, countOf } from '../helpers/e2e';

describe('C. 资金流图表', () => {
  beforeEach(async () => {
    await openApp();
  });

  it('C1: 图表容器存在且渲染出 ECharts canvas', async () => {
    await expect(await $('[data-testid="chart-box"]')).toBeDisplayed();
    const canvasCount = await countOf('[data-testid="chart-box"] canvas');
    expect(canvasCount).toBeGreaterThan(0);
  });

  it('C2: 图表容器有固定高度（560px）', async () => {
    const h = await browser.execute(() => {
      const el = document.querySelector('[data-testid="chart-box"]') as HTMLElement | null;
      return el ? el.offsetHeight : 0;
    });
    expect(h).toBe(560);
  });

  it('C3: 最近拉取状态区存在（加载中或已有时间戳）', async () => {
    await expect(await $('[data-testid="chart-last-fetch"]')).toBeDisplayed();
    // 不精确断言内容：可能「正在初始化…」或「最近拉取: xx」（取决于网络）
    const t = await textOf('chart-last-fetch');
    expect(t.length).toBeGreaterThan(0);
  });
});
