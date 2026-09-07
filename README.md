# A股板块资金流

A股板块资金流向实时监控桌面应用，基于 Tauri 2 + Vue 3 + TypeScript 构建。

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

## 数据源

从东方财富 push2 接口获取板块资金流数据，包含：
- 主力净流入
- 超大单/大单/中单/小单净流入
- 每分钟采样点(09:30-15:00)
