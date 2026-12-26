# A股板块资金流

A股板块资金流向实时监控桌面应用，基于 Tauri 2 + Vue 3 + TypeScript 构建。

在线版（网页）：<https://a-share-sector-fund-flow.cd-ii.com>

## 功能特性

- **实时数据**：5 秒自动刷新，展示板块主力资金流入/流出趋势
- **三大分类**：行业板块(128)、概念板块(504)、地域板块(31)，Tab 切换
- **可视化图表**：ECharts 折线图，展示 09:30-15:00 累计资金流向
- **灵活筛选**：搜索板块名称，点击选择/取消板块
- **数据缓存**：localStorage 本地缓存 3 天，启动自动恢复上次选择
- **MSIX 打包**：支持 Windows Store 发布

## 技术栈

| 层级 | 技术 |
|------|------|
| 桌面框架 | Tauri 2 |
| 前端框架 | Vue 3 (Composition API + `<script setup>`) |
| 构建工具 | Vite 8 |
| UI 样式 | Tailwind CSS 4 |
| 图表库 | ECharts 6 |
| 数据源 | 东方财富 push2 API |
| 包管理 | pnpm |

## 项目结构

```
├── src/
│   ├── components/
│   │   ├── AppHeader.vue        # 顶部标题 + 状态指示
│   │   ├── FundFlowChart.vue    # ECharts 资金流折线图
│   │   └── SectorList.vue       # 板块列表(搜索 + Tab + 选择)
│   ├── composables/
│   │   ├── useClock.ts          # 时钟
│   │   └── useFundFlow.ts       # 数据拉取 + 状态管理
│   ├── config/
│   │   └── sectors.ts           # 板块配置数据
│   ├── utils/
│   │   ├── api.ts               # 东方财富 API
│   │   ├── cache.ts             # localStorage 缓存
│   │   └── format.ts            # 日期/数值格式化
│   ├── App.vue
│   └── main.ts
├── src-tauri/
│   ├── icons/                   # 应用图标
│   ├── gen/windows/             # MSIX 打包配置
│   ├── tauri.conf.json
│   └── Cargo.toml
├── 行业板块.json
├── 概念板块.json
└── 地域板块.json
```

## 开发

```bash
# 安装依赖
pnpm install

# 启动开发服务
pnpm tauri dev

# 构建前端
pnpm build
```

## 构建发布版本

```bash
# 构建 exe
pnpm tauri build

# 构建 MSIX (Windows Store)
pnpm tauri:windows:build
```

MSIX 输出路径：`src-tauri/target/msix/`

## E2E 测试

采用 **WDIO (WebdriverIO) + @wdio/tauri-service 的 Browser Mode**：用纯 Chrome 打开 Vite dev server 测前端渲染层，不需要 Tauri 二进制或任何原生驱动。方案参考 `DataChart` 项目。

### 运行

```bash
# 快速验证环境可用（S1 页面挂载 / S2 关键 testid 锚点）
pnpm test:e2e:spike

# 运行完整用例（A 外壳 / B 列表交互 / C 图表，共 16 条）
pnpm test:e2e:browser
```

dev server 由 tauri-service 在测试进程内自动起停（端口固定 1420），结束后自动清理，无需手动执行 `pnpm dev`。

### 配置要点（含踩坑结论）

- **Browser Mode**：`capabilities.browserName: 'tauri'` + `wdio:tauriServiceOptions.mode: 'browser'`，服务会改写为 `chrome` 并注入 IPC mock。
- **禁用 BiDi**：`capabilities.webSocketUrl: false`。默认 BiDi 下本机 Chromedriver 155 启动 Chrome 即崩（`DevToolsActivePort file doesn't exist`），回退传统 WebDriver 后稳定。
- **headless + 独立 profile**：`goog:chromeOptions.args` 含 `--headless=new --no-sandbox --disable-gpu --user-data-dir=C:\repo\e2e-chrome-profile`，规避虚拟桌面环境 Chrome 启动崩溃。想看真实窗口时去掉 `--headless=new` 即可。
- **函数式 devServer**：`devServer: async () => (await import('vite')).createServer(...)`。字符串命令形式（`command: 'pnpm dev'`）在 Windows/PowerShell 下 spawn 的 pnpm.ps1 无法真正拉起 dev server，导致浏览器导航拿不到页面；函数式在测试进程内程序化启动 Vite，彻底规避子进程问题。
- **spec 用 WDIO 运行时全局**：`describe / it / expect / browser` 不 import（`@wdio/globals` 只导出 `browser/expect`）；ts-node 用 `transpileOnly: true` 只转译不查类型。
- **文本断言走 `browser.execute` 读 `textContent`**：WebDriver 的 `getText()` 对横向裁剪/滚出视口的元素返回空串，`e2e/helpers/e2e.ts` 统一规避。
- 每条用例前 `localStorage.clear()`，避免 3 天板块缓存影响 UI 断言。

### 测试文件

```
e2e/
├── helpers/
│   └── e2e.ts                 # openApp / clickTestId / textOf / setInputValue 等
├── specs/
│   ├── 01-shell.spec.ts       # 标题、状态/时钟/日期、图表、Tab 默认激活
│   ├── 02-sector-list.spec.ts # Tab 切换、搜索过滤、清除搜索、点击板块
│   └── 03-fund-flow.spec.ts   # ECharts canvas 渲染、容器高度
└── spike/
    └── 00-browser-mode-spike.spec.ts  # 环境可行性 + 关键 testid 锚点
```

前端组件通过 `data-testid` 暴露测试锚点（`App.vue` / `AppHeader.vue` / `SectorList.vue` / `FundFlowChart.vue`），不涉及业务逻辑改动。

## 在线部署（Cloudflare Workers）

线上地址：<https://a-share-sector-fund-flow.cd-ii.com>（备用 <https://a-share-sector-fund-flow.yxming99.workers.dev>）

网页版直接发布 `pnpm build` 产出的 `dist/`，以 Cloudflare Workers「静态资源」托管，自定义域由 Workers 自动创建 DNS 记录并签发证书。**不要用 Cloudflare Pages 的自定义域**：Pages 需要 Zone.DNS 编辑权限（普通 wrangler OAuth 令牌没有），且同一域名若已挂在 Pages 项目上，Worker 侧不会再生成 DNS。

### 部署配置

项目根目录 `wrangler.toml`：

```toml
name = "a-share-sector-fund-flow"
compatibility_date = "2025-12-01"
workers_dev = true

routes = [
  { pattern = "a-share-sector-fund-flow.cd-ii.com", custom_domain = true }
]

[assets]
directory = "./dist"
```

两个注意点：

- `routes` 必须写在 `[assets]` 之前，否则会被 TOML 归入 assets 字段并报 `Unexpected fields`；
- 纯静态资源 Worker 不要再写 `main` 入口，只声明 `[assets]`。

### 部署步骤

```bash
# 1. 构建前端产物（不需要 Tauri 打包，网页版只用 dist）
pnpm install
pnpm build          # 产物输出到 dist/

# 2. 认证（二选一）
npx wrangler login  # 浏览器 OAuth 授权
```

```powershell
# 或者用环境变量（PowerShell）
$env:CLOUDFLARE_API_TOKEN  = "<Cloudflare API token>"
$env:CLOUDFLARE_ACCOUNT_ID = "<account id>"
```

```bash
# 3. 部署（在项目根目录执行，每次发布只需这一步）
npx wrangler deploy
```

部署成功会输出两个地址：`https://a-share-sector-fund-flow.yxming99.workers.dev` 与 `a-share-sector-fund-flow.cd-ii.com (custom domain)`。

### 部署后核对

```powershell
Resolve-DnsName a-share-sector-fund-flow.cd-ii.com -Server 1.1.1.1  # 返回 Cloudflare 代理 A 记录
curl.exe -I https://a-share-sector-fund-flow.cd-ii.com/              # 200 text/html
curl.exe -I https://a-share-sector-fund-flow.cd-ii.com/assets/index-<hash>.js  # 200 text/javascript
```

- `/index.html` 会 307 跳转到 `/`，属 Workers 静态资源的正常行为；
- 自定义域刚生效时首次访问可能返回 500，重试即 200（证书 / DNS 传播的瞬时状态）；
- 构建产物文件名带内容 hash（如 `assets/index-BZAs3DLm.js`），每次 `pnpm build` 后文件名会变化，属正常；
- 网页版与桌面端共用同一套 `src/utils/api.ts`，直接 `fetch` 东方财富接口；线上实测请求成功、图表与板块数值正常渲染，无 CORS 报错。

## 数据源

从东方财富 push2 接口获取板块资金流数据，包含：
- 主力净流入
- 超大单/大单/中单/小单净流入
- 每分钟采样点(09:30-15:00)

## 许可证

本项目采用 [MIT](./LICENSE) 许可证。

