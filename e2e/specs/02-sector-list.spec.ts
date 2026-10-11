/**
 * B 组：板块列表交互
 * 覆盖：分类 Tab 切换、搜索过滤、清除搜索
 */
import { openApp, clickTestId, countOf, textsOf, setInputValue, getInputValue } from '../helpers/e2e';

const LIST_ITEMS = '[data-testid="sector-list"] li';

describe('B. 板块列表交互', () => {
  beforeEach(async () => {
    await openApp();
  });

  it('B1: 切到「概念板块」后列表切换为该分类', async () => {
    await clickTestId('sector-tab-concept');
    await expect(await $('[data-testid="sector-tab-concept"]')).toBeDisplayed();
    const names = await textsOf(`${LIST_ITEMS} [class*="truncate"]`);
    expect(names.length).toBeGreaterThan(0);
  });

  it('B2: 切到「地域板块」后列表切换为该分类', async () => {
    await clickTestId('sector-tab-region');
    const names = await textsOf(`${LIST_ITEMS} [class*="truncate"]`);
    expect(names.length).toBeGreaterThan(0);
  });

  it('B3: 搜索过滤命中「半导体」', async () => {
    // 默认行业 Tab 下搜索
    await setInputValue('sector-search', '半导体');
    // v-model 生效，输入框值已更新
    expect(await getInputValue('sector-search')).toBe('半导体');
    const names = await textsOf(`${LIST_ITEMS} [class*="truncate"]`);
    expect(names.length).toBe(1);
    expect(names[0]).toContain('半导体');
  });

  it('B4: 搜索无结果时列表为空', async () => {
    await setInputValue('sector-search', '不存在的板块XYZ');
    const n = await countOf(LIST_ITEMS);
    expect(n).toBe(0);
  });

  it('B5: 点击「×」清除搜索后恢复完整列表', async () => {
    const before = await countOf(LIST_ITEMS);
    await setInputValue('sector-search', '半导体');
    expect(await countOf(LIST_ITEMS)).toBe(1);

    // 清除按钮出现并点击
    await expect(await $('[data-testid="sector-search-clear"]')).toBeDisplayed();
    await clickTestId('sector-search-clear');
    await browser.waitUntil(async () => (await countOf(LIST_ITEMS)) === before, {
      timeout: 10_000,
      timeoutMsg: '清除搜索后列表未恢复',
    });
    expect(await getInputValue('sector-search')).toBe('');
  });

  it('B6: 点击板块项可正常交互（不报错、元素仍在列表）', async () => {
    const first = await $(`${LIST_ITEMS} button`);
    await first.waitForExist({ timeout: 15_000 });
    await first.click();
    await expect(await $(`${LIST_ITEMS} button`)).toBeExisting();
  });
});
