/**
 * A股板块资金流 —— E2E 通用 helpers（L1 Browser Mode）
 *
 * 约定（参考 DataChart 踩坑总结）：
 * 1. 断言文本一律用 browser.execute() 读 textContent —— WebDriver 的 getText()
 *    对被横向裁剪或滚出视口的元素返回空串。
 * 2. 每条用例开始前导航到首页，保证 Vue 应用状态干净。
 * 3. 本项目数据经 fetch 请求东方财富公开接口，e2e 只做确定性 UI 断言，
 *    不 mock 也不断言实时行情数值。
 */
import { browser } from '@wdio/globals';

export const DEV_SERVER_URL = 'http://localhost:1420/';

/** 导航到首页并等待应用挂载 */
export async function openApp(): Promise<void> {
  await browser.url(DEV_SERVER_URL);
  await browser.waitUntil(
    async () => browser.execute(() => !!document.querySelector('[data-testid="app-root"]')),
    { timeout: 30_000, timeoutMsg: '应用未在 30s 内挂载（dev server 是否就绪？）' }
  );
}

/** 点击带 data-testid 的元素 */
export async function clickTestId(testid: string): Promise<void> {
  const el = await $(`[data-testid="${testid}"]`);
  await el.waitForExist({ timeout: 15_000 });
  await el.waitForClickable({ timeout: 15_000 });
  await el.click();
}

/** 文本内容（浏览器侧读 textContent，避开可见性/裁剪问题） */
export async function textOf(testid: string): Promise<string> {
  return browser.execute((tid: string) => {
    const el = document.querySelector(`[data-testid="${tid}"]`);
    return el ? (el.textContent ?? '').trim() : '';
  }, testid);
}

/** 指定 CSS 选择器匹配元素数 */
export async function countOf(selector: string): Promise<number> {
  return browser.execute(
    (sel: string) => document.querySelectorAll(sel).length,
    selector
  );
}

/** 指定 CSS 选择器下所有元素的 textContent 列表 */
export async function textsOf(selector: string): Promise<string[]> {
  return browser.execute((sel: string) =>
    Array.from(document.querySelectorAll(sel)).map((e) => (e.textContent ?? '').trim())
  , selector);
}

/** 设置 input 值（用原生 setter + input 事件，保证 Vue v-model 生效） */
export async function setInputValue(testid: string, value: string): Promise<void> {
  await browser.execute(
    (tid: string, val: string) => {
      const node = document.querySelector(`[data-testid="${tid}"]`);
      const el = (node && node.tagName === 'INPUT'
        ? node
        : node?.querySelector('input')) as HTMLInputElement | null;
      if (!el) throw new Error(`未找到 input: ${tid}`);
      const setter = Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        'value'
      )!.set!;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    },
    testid,
    value
  );
}

/** 读取 input 当前值 */
export async function getInputValue(testid: string): Promise<string> {
  return browser.execute((tid: string) => {
    const node = document.querySelector(`[data-testid="${tid}"]`);
    const el = (node && node.tagName === 'INPUT'
      ? node
      : node?.querySelector('input')) as HTMLInputElement | null;
    return el ? el.value : '';
  }, testid);
}

/** 等待指定元素文本包含某文案 */
export async function waitForTextContains(testid: string, text: string, timeout = 10_000): Promise<void> {
  await browser.waitUntil(
    async () => (await textOf(testid)).includes(text),
    { timeout, timeoutMsg: `元素 ${testid} 未出现文案「${text}」` }
  );
}
