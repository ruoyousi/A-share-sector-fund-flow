import type { Options } from '@wdio/types';
import { resolve } from 'node:path';

/**
 * A股板块资金流 —— e2e Browser Mode（L1 渲染层）配置
 * Chrome + Vite dev server，不需要 Tauri 二进制与任何原生驱动。
 * 端口固定 1420（与 vite.config.ts / tauri.conf.json 的 devUrl 一致）。
 *
 * 关键决策（2026-10-10 实测）：
 * - devServer 用函数式（程序化 createServer）：字符串命令形式（command:'pnpm dev'）
 *   在 Windows/PowerShell 下 spawn 的 pnpm.ps1 无法真正拉起 dev server，浏览器导航
 *   会一直拿不到页面。函数式由服务在本进程内启动 Vite，彻底规避子进程问题。
 * - webSocketUrl:false + headless：本机默认 BiDi 下 Chrome 启动即崩
 *   （DevToolsActivePort file doesn't exist），回退传统 WebDriver 并加 headless/
 *   独立 profile 后可稳定启动。
 */
export const config: Options.Testrunner = {
  runner: 'local',
  autoCompileOpts: {
    tsNodeOpts: {
      project: './tsconfig.json',
      transpileOnly: true, // 只转译不做类型检查：spec 用 WDIO 运行时全局 describe/it/expect/browser
    },
  },

  specs: ['./e2e/specs/**/*.spec.ts', './e2e/spike/*.spec.ts'],
  exclude: [],

  maxInstances: 1,
  capabilities: [
    {
      browserName: 'tauri', // 服务在 browser mode 下会改写为 'chrome'
      'wdio:tauriServiceOptions': {
        mode: 'browser',
        devServerUrl: 'http://localhost:1420',
      },
      // 禁用 BiDi，回退传统 WebDriver，确保 goog:chromeOptions 参数生效
      webSocketUrl: false,
      // 独立 profile + headless，规避本机/虚拟桌面环境 Chrome 启动崩溃
      'goog:chromeOptions': {
        args: [
          '--headless=new',
          '--no-sandbox',
          '--disable-gpu',
          '--disable-dev-shm-usage',
          `--user-data-dir=${resolve(process.cwd(), 'e2e-chrome-profile')}`,
        ],
      },
    },
  ],

  services: [
    [
      '@wdio/tauri-service',
      {
        mode: 'browser',
        devServerUrl: 'http://localhost:1420',
        // 函数式：在本进程内程序化启动 Vite，由服务起停（规避 Windows spawn pnpm 失效）
        devServer: async () => {
          const { createServer } = await import('vite');
          const server = await createServer({ configFile: './vite.config.ts' });
          await server.listen();
          return {
            url: server.resolvedUrls?.local?.[0] ?? 'http://localhost:1420',
            close: () => server.close(),
          };
        },
        captureFrontendLogs: true,
      },
    ],
  ],

  logLevel: 'info',
  bail: 0,
  waitforTimeout: 10_000,
  connectionRetryTimeout: 120_000,
  connectionRetryCount: 3,

  framework: 'mocha',
  reporters: ['spec'],

  mochaOpts: {
    ui: 'bdd',
    timeout: 120_000,
  },

  // 每条用例前清空本地缓存（本项目缓存板块数据 3 天），避免数据残留影响 UI 断言
  before: async () => {
    await browser.execute(() => {
      try {
        localStorage.clear();
      } catch {
        /* ignore */
      }
    });
  },

  afterTest: async function (test, _ctx, { error }) {
    if (error) {
      const name = test.title.replace(/\W+/g, '-').slice(0, 60);
      await browser.saveScreenshot(`./e2e/screenshots/fail-${name}.png`);
    }
  },
};
