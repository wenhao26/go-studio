# 03 · 设计系统（Design System）

> 定位：**Layui 2.13.9 组件骨架 + 自建轻量企业级视觉层**。所有页面的信息层级、配色、字体、组件外观与交互反馈统一由本设计系统约束，不引入深色侧栏、teal 强调色或装饰性卡片样式。
> 设计依据：`.opencode/skills/` 的 `ui-ux-pro-max`（企业数据看板风格、SaaS 蓝色系、Minimal Swiss 字体方向、表单/表格 UX 准则）、`frontend-design`（克制的单一强调色、去装饰性眉标、移动反馈）、`design-system`（primitive → semantic → component 三层 token）；`ui-styling` 仅作主题/可访问性参考（不使用 Tailwind / shadcn）。
> 实现落点：所有 token 与样式写在 `assets/css/admin.css`，Layui 原文件不动；各模块的 HTML + JS 用法见 [08-modules.md](08-modules.md)。

---

## 1. 设计方向：Cobalt Console（浅色 · 克制 · 数据优先）

**风格关键词**：浅色优先（Light-first）、冷灰画布、白色表面、单一钴蓝强调、1px 细边框、适中密度、层级靠字号/字重/间距而非阴影。

| 原则 | 具体做法 | 避免（常见模板的通病） |
|---|---|---|
| 浅色轻盈 | 侧栏、顶栏、卡片均为白底；画布为冷灰 `#f6f8fb` | 整块深色侧栏/深色大横幅造成的厚重感 |
| 单一主色 | 仅主操作、当前导航、选中态、焦点使用钴蓝 `#2563EB`；其余为中性灰 | 青绿 + 紫 + 多色渐变到处抢注意力 |
| 状态色只表状态 | success / warning / danger 仅用于状态标签、提示、趋势；不用于装饰 | 语义色用于图标底色装饰 |
| 信息层级 | 页面 `h1` 22px → 卡片标题 15px → 正文 14px → 表格 13px → 辅助 12px；字重仅 400/500/600 | 9–10px 微字号、全大写英文字距眉毛（`ONE-CLICK CREATION` 等一律移除） |
| 克制的表面 | 卡片 = 白底 + 1px 边框 + 10px 圆角，**默认无投影**；仅下拉、弹层、浮起控件用阴影 | 每张卡片同款灰投影、渐变装饰、大面积毛玻璃 |
| 反馈清晰 | hover 150ms、focus-visible 3px 焦点环、按下不位移、异步按钮禁用并换文案 | 无焦点样式、点击无反馈、用 toast 代替字段错误 |
| 可复制 | 通用样式类按模块收敛（`.ad-card`、`.ad-toolbar`、`.ad-table-card`、`.ad-form`、`.ad-tag`、`.ad-empty` …） | 每页发明一套相似但不同的类名与颜色 |

**品牌表达**：只放在侧栏品牌区的钴蓝圆角方块字母/图标（28px）+ 站点名（15px/600）；顶栏与页面内不重复品牌口号。

---

## 2. Token 架构（三层）

`admin.css` 顶部按三层声明，组件与页面样式只引用语义/组件 token，不直接写裸色值：

```text
Primitive（原始色阶/尺寸） → Semantic（--ad-* 用途） → Component（--ad-btn-* / --ad-input-* …）
```

命名统一 `--ad-` 前缀。Layui 2.13.9 核心样式不使用 CSS 变量，因此 Layui 组件覆盖区按类名引用这些变量。

### 2.1 Primitive 色阶

| 色阶 | 值 |
|---|---|
| Cobalt | 50 `#eff6ff` · 100 `#dbeafe` · 200 `#bfdbfe` · 300 `#93c5fd` · 500 `#3b82f6` · 600 `#2563eb` · 700 `#1d4ed8` · 800 `#1e40af` |
| Ink（冷灰） | 25 `#fcfcfd` · 50 `#f8fafc` · 100 `#f2f4f7` · 200 `#eaecf0` · 300 `#d0d5dd` · 400 `#98a2b3` · 500 `#667085` · 600 `#475467` · 700 `#344054` · 800 `#1d2939` · 900 `#101828` |
| Success | 50 `#ecfdf3` · 200 `#abefc6` · 700 `#067647` |
| Warning | 50 `#fffaeb` · 200 `#fedf89` · 700 `#b54708` |
| Danger | 50 `#fef3f2` · 200 `#fecdca` · 700 `#b42318` · 600 `#d92d20` |
| Violet（仅数据/装饰） | 50 `#f4f3ff` · 200 `#d9d6fe` · 700 `#5925dc` |
| Sky（仅数据） | 500 `#0ea5e9` |
| Amber（仅数据/图表线） | 500 `#f59e0b` |

### 2.2 Semantic token

| Token | 值 | 用途 |
|---|---|---|
| `--ad-bg` | `#f6f8fb` | 页面画布 |
| `--ad-surface` | `#ffffff` | 侧栏、顶栏、卡片、弹层、表格 |
| `--ad-surface-muted` | `#f8fafc` | 表头、信息块、只读区域 |
| `--ad-surface-hover` | `#f9fafb` | 表格行/列表项 hover |
| `--ad-border` | `#e4e7ec` | 卡片、容器、分割线 |
| `--ad-border-strong` | `#d0d5dd` | 输入框、次按钮、hover 边框 |
| `--ad-divider` | `#eaecf0` | 表格行线、内部分隔 |
| `--ad-text` | `#101828` | 标题、关键数值 |
| `--ad-text-2` | `#344054` | 正文、表格内容、侧栏菜单 |
| `--ad-text-3` | `#667085` | 辅助说明、占位符、表头（白底/`#f8fafc` 上均满足 AA） |
| `--ad-text-disabled` | `#98a2b3` | 仅禁用态，不用于必要信息 |
| `--ad-primary` | `#2563eb` | 主按钮、链接、焦点、选中 |
| `--ad-primary-hover` | `#1d4ed8` | 主按钮 hover |
| `--ad-primary-active` | `#1e40af` | 主按钮 active |
| `--ad-primary-soft` | `#eff6ff` | 当前导航底、选中行、软标签底、banner 邻近色 |
| `--ad-primary-soft-border` | `#bfdbfe` | 主色软底边框 |
| `--ad-primary-soft-text` | `#1d4ed8` | 主色软底文字 |
| `--ad-banner-bg` | `#f5f8ff` | 数据概览横幅、摘要面板 |
| `--ad-banner-border` | `#dbeafe` | 上述浅色横幅边框 |
| `--ad-focus-ring` | `0 0 0 3px rgba(37,99,235,.28)` | `:focus-visible` 外环（配合 1px 主色边框） |
| `--ad-loading-indicator` | `#2563eb` | 浅底 loading 指示色（`layer.load` 0/1/2、加载消息 icon 16） |
| `--ad-loading-track` | `#bfdbfe` | `layer.load(2)` 圆环轨道 |
| `--ad-loading-indicator-on-dark` | `#93c5fd` | 深色 `.layui-layer-hui` 上的 loading 指示色 |

**侧栏/顶栏专用语义**（默认浅色）：

| Token | 值 |
|---|---|
| `--ad-sidebar-bg` | `#ffffff` |
| `--ad-sidebar-border` | `#e4e7ec` |
| `--ad-sidebar-text` | `#344054` |
| `--ad-sidebar-muted` | `#667085` |
| `--ad-sidebar-hover` | `#f2f4f7` |
| `--ad-sidebar-active-bg` | `#eff6ff` |
| `--ad-sidebar-active-text` | `#1d4ed8` |
| `--ad-sidebar-active-bar` | `#2563eb` |
| `--ad-header-bg` | `#ffffff` |
| `--ad-header-border` | `#e4e7ec` |

**禁止**：`#98a2b3`、`#667085` 以下更浅的灰不得作为白底/浅底上的必要说明文字；`#94a3b8` 等过浅灰色不用于正文。

### 2.3 语义状态色（软标签 `.ad-tag`、提示条、趋势）

| 语义 | 前景 | 背景 | 边框 | 用途 |
|---|---|---|---|---|
| primary / 进行中 | `#1d4ed8` | `#eff6ff` | `#bfdbfe` | 生成中、待审、当前选中 |
| success / 完成 | `#067647` | `#ecfdf3` | `#abefc6` | 已完成、已通过、正向趋势 |
| warning / 待处理 | `#b54708` | `#fffaeb` | `#fedf89` | 已暂停、风险提示、待确认 |
| danger / 异常 | `#b42318` | `#fef3f2` | `#fecdca` | 异常、低于阈值、失败、负向趋势 |
| neutral / 默认 | `#344054` | `#f2f4f7` | `#e4e7ec` | 普通标签、已暂停中性态 |
| violet（仅装饰/数据） | `#5925dc` | `#f4f3ff` | `#d9d6fe` | 题材图标底、图表系列 |

- 软标签结构：可选 6px 圆点 + 12px/500 文案 + `2px 8px` 内边距 + 6px 圆角；不用于交互。
- 脉冲圆点仅用于「生成中/运行中」，受 `prefers-reduced-motion` 控制。

### 2.4 图表色板（ECharts 使用）

| 语义 | 色值 | 用途 |
|---|---|---|
| 主系列 | `#2563eb` | 产量柱、主对比 |
| 次系列 | `#0ea5e9` | 千字成本柱、成本构成第 2 项 |
| 强调线 | `#f59e0b` | 完成率线、成本构成第 3 项 |
| 装饰/构成 | `#7c3aed` | 耗时堆叠第 4 段 |
| 中性 | `#94a3b8` | 成本构成第 4 项、耗时堆叠第 5 段 |
| 轨道/网格 | `#eaecf0` / `#f2f4f7` | 轴线、网格线、track |
| Tooltip | 背景 `#101828`，文字 `#f8fafc` | 深色提示（浮层例外） |

---

## 3. 字体与排版

系统字体栈（全部本地，无网络字体；不引入 Google Fonts）：

```text
--ad-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "PingFang SC",
           "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei", "Noto Sans SC", sans-serif;
--ad-font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
```

| 角色 | 字号/行高 | 字重 | 说明 |
|---|---|---|---|
| 页面标题 `h1` | 22px / 1.35（小屏 20px） | 600 | 页头；无英文眉标 |
| 横幅/页面标题 | 22px / 1.35 | 600 | 概览横幅、页面主标题 |
| 卡片标题 | 15px / 1.4 | 600 | `.ad-card-title` |
| 正文 | 14px / 1.6 | 400 | 说明、表单、弹层 |
| 表格正文 | 13px / 1.5 | 400/500 | 表格单元格、列表 |
| 辅助/标签/meta | 12px / 1.5 | 400/500 | **最小字号**；不用 11px 以下 |
| 表单标签 | 13px / 1.5 | 500 | 上方对齐，必填前带 `*` |
| KPI 数值 | 26px / 1.25 | 600 | `font-variant-numeric: tabular-nums` |
| 进度大数字 | 32px / 1.2 | 600 | 进度 47% |
| 等宽编码 | 12px | 400/500 | 单号/编码 |

- 仅使用 400 / 500 / 600 三个字重；标题不加字间距；**不再使用**全大写英文眉标（`ONE-CLICK CREATION`、`PRODUCTION INSIGHTS`、`NOVEL OPERATIONS` 等）与 `·` 拼接的装饰性 meta 串；需要分组信息时用普通中文小标或换行。
- 所有数字使用 `tabular-nums`；单位（本 / 万字 / 项 / %）比数值小 2px 且用 `--ad-text-3`。
- 长文本单行省略 + `title` 原生提示；正文可换行。

---

## 4. 间距、圆角、阴影、动效

| 项 | 值 |
|---|---|
| 间距阶梯 | 4 / 8 / 12 / 16 / 20 / 24 / 32 / 40 px |
| 页面内边距 | 24px（`<768px` 16px） |
| 区块间距 | 20px（卡片间、卡片到下一区块）；页头到内容 20px |
| 卡片内边距 | 20px（紧凑卡/KPI 16px，列表行 12–16px） |
| 控件高度 | 默认 36px；`sm` 32px；`xs` 28px；移动端主操作命中区 ≥40px（目标 44） |
| 表格行高 | 约 48px（单元格上下 12px） |
| `--ad-radius-sm` | 6px（标签、小徽标、菜单项） |
| `--ad-radius-md` | 8px（按钮、输入、下拉、图标按钮） |
| `--ad-radius-lg` | 10px（卡片、表格容器、下拉面板） |
| `--ad-radius-xl` | 12px（弹层、浅色横幅） |
| 胶囊 | 999px（圆点徽标、头像、状态点） |
| `--ad-shadow-xs` | `0 1px 2px rgba(16,24,40,.05)`（选中分段、hover 浮起） |
| `--ad-shadow-sm` | `0 1px 2px rgba(16,24,40,.06), 0 1px 3px rgba(16,24,40,.10)`（下拉、气泡） |
| `--ad-shadow-md` | `0 4px 8px -2px rgba(16,24,40,.10), 0 2px 4px -2px rgba(16,24,40,.06)`（浮层） |
| `--ad-shadow-lg` | `0 12px 16px -4px rgba(16,24,40,.08), 0 4px 6px -2px rgba(16,24,40,.03)`（layer 弹层） |
| 动效 | hover/active 150ms ease；浮层出现 180–200ms ease-out；只做透明度/边框/底色过渡，**不做位移或缩放** |
| 减少动效 | `@media (prefers-reduced-motion: reduce)` 下关闭脉冲、旋转、过渡；`scroll-behavior: auto` |

- **卡片默认无阴影**：`background: var(--ad-surface); border: 1px solid var(--ad-border); border-radius: var(--ad-radius-lg);`。可点击卡片 hover 仅边框变 `--ad-border-strong`（+ 可选 `--ad-shadow-xs`）。
- 焦点环：`:focus-visible { outline: none; border-color: var(--ad-primary); box-shadow: var(--ad-focus-ring); }`（不能只移除 outline 而不给环）。Layui 自带 focus 样式的控件保持可见即可。
- 不使用大面积渐变、毛玻璃、重投影。

---

## 5. 布局尺寸

| 项 | 桌面（≥1024px） | 小屏（<1024px） |
|---|---|---|
| 侧栏宽度 | 240px，白底，右侧 1px 边框 | 240px 抽屉（白底 + 遮罩），默认隐藏 |
| 顶栏高度 | 56px，白底，底部 1px 边框 | 56px，显示菜单按钮 |
| 内容区 | 画布 `--ad-bg`，内边距 24px，最大宽 1480px 居中 | 内边距 16px，最大宽 100% |
| 页脚签名 | 居中 12px `--ad-text-3`，上下留白 24px/8px | 同左 |
| 横幅/摘要面板 | 内边距 24px（小屏 20px），圆角 12px，浅蓝底 + 1px 边框 | 同左 |
| 主内容 + 侧栏 | ≥1200px 并排（右栏 340–350px） | 堆叠为单列 |

- 侧栏结构：品牌区 56px 高 → 工作区卡（紧凑）→ 导航区（可滚动，隐藏粗滚动条，铺满剩余高度）。
- 菜单项默认**不加图标**（纯文字 + 分组标题 + 右侧徽标/圆点），减少噪音；品牌区使用 `layui-icon-app` 图标方块。若使用者需要图标可在配置项 `icon` 中自行添加。
- 栅格使用 Layui 栅格 + 少量媒体查询：
  - KPI 卡：桌面 4 列（报表 3 列 × 2 行）；`<992px` 2 列；`<576px` 1 列。
  - 表单两栏：`≥768px` 两栏（每项标签在上、控件在下），更窄单列。
  - 表格：卡片内横向滚动（任务表最小宽约 1040px，报表明细约 900px），整页不横滚。

---

## 6. 组件规范（状态与外观）

Layui 负责 DOM 结构与行为，`admin.css` 负责以下皮肤与状态；**不自造同类交互组件**。

### 6.1 按钮

| 类型 | 默认 | Hover | Active | Disabled |
|---|---|---|---|---|
| 主按钮 `layui-btn` | 底 `--ad-primary`，字白，36px 高，8px 圆角 | 底 `--ad-primary-hover` | 底 `--ad-primary-active` | 底 `#f2f4f7`，字 `--ad-text-disabled`，边框 `--ad-border` |
| 次按钮 `.layui-btn-primary` | 白底，边框 `--ad-border-strong`，字 `--ad-text-2` | 底 `#f9fafb`，边框 `--ad-text-3` | 底 `#f2f4f7` | 同上 |
| 文字/链接按钮 `.ad-link` | 字 `--ad-primary-soft-text`，无底无边 | 字 `--ad-primary-hover` + 浅底 | 同 hover 加深 | 字 `--ad-text-disabled` |
| 危险按钮 `layui-btn-danger` | Layui 红底（`#ff5722` 系由 token 覆盖为 `#d92d20`） | 加深 | 加深 | 同禁用 |

- 主按钮一屏最多 1–2 个（页头主操作 + 弹层确认）；表格行内统一用 `.ad-link` 文本按钮或 `layui-btn-primary layui-btn-xs`（全站二选一：**行内操作统一 `.ad-link` 文本按钮**）。
- 图标按钮（通知、菜单、专注、关闭）：32×32px 命中区，8px 圆角，hover 浅灰底，必须 `aria-label`。
- 禁用态使用 Layui 原生 `disabled` 属性或类，不允许「看起来能点但无反应」。

### 6.2 输入框 / 下拉 / 文本域 / 选择

| 状态 | 边框 | 说明 |
|---|---|---|
| 默认 | `--ad-border-strong` | 高 36px，圆角 8px，底白，字 14px `--ad-text` |
| Hover | `--ad-text-3` | — |
| Focus | `--ad-primary` + `--ad-focus-ring` | 不使用 `outline: none` 且无替代 |
| Error | `#d92d20` | 下方 12px 错误文案 `--ad-danger-fg` + `aria-describedby` / `lay-verify` 提示 |
| Disabled | `--ad-border`，底 `#f9fafb` | 字 `--ad-text-3` |

- 表单采用**标签上方对齐**（`.ad-form .layui-form-label` 去左浮动、宽自动、左对齐，`.layui-input-block` 去掉左边距）；必填 `*` 使用 danger 色，校验失败自动加 `.ad-error`。
- 下拉面板（`.layui-form-select dl`）：白底、1px 边框、10px 圆角、`--ad-shadow-sm`；选中项主色。
- Radio 卡片（`.ad-choice`）、开关（`lay-skin="switch"`）、复选保持 Layui 结构与行为；选中色为 `--ad-primary`。
- 字符计数、说明文字放在控件下方 12px `--ad-text-3`；错误提示替换说明位置。

### 6.3 卡片与页头

- `.ad-card`：白底 + 1px 边框 + 10px 圆角 + 20px 内边距；卡头 `.ad-card-head` 左右分布（标题 15px/600 + 说明 12px `--ad-text-3`，右侧链接/操作）。
- `.ad-page-head`：左标题组（`h1` + 13px 描述），右操作按钮组；窄屏换行（按钮组换到下一行，左对齐）。
- `.ad-banner`：浅蓝底 `--ad-banner-bg` + 边框 `--ad-banner-border` + 12px 圆角；用于数据概览横幅与摘要区；**不使用深色底**。

### 6.4 表格

| 项 | 规范 |
|---|---|
| 容器 | `.ad-table-card` 白底、1px 边框、10px 圆角；表格在卡片内横向滚动 |
| 表头 | 底 `#f8fafc`，12px/500 `#475467`，无粗体大写字距 |
| 行 | 13px `--ad-text-2`，行分隔线 `#eaecf0`，hover `#f9fafb`，选中行 `#f5f8ff` |
| 行操作 | 统一 `.ad-link` 文本按钮，每行最多 2 个（按状态固定，见 05） |
| 空态 | `.ad-empty`：40px 浅灰圆图标 + 14px/600 标题 + 12px 说明 + 可选主/次按钮；Layui table 用 `text.none` |
| 批量栏 | `.ad-bulk-bar`：`--ad-primary-soft` 底 + `--ad-primary-soft-border` 边框，左侧计数，右侧操作；选中数 >0 才显示 |
| 分页 | Layui table 内置分页；当前页主色底白字；总条数/区间显示在表格左下方 12px 辅助色 |

### 6.5 Tabs（Layui 2.13 `tabs` 组件）

- **下划线式**（类 `.ad-tabs-underline`；状态页签、信息 Tabs）：激活项字 `#1d4ed8`/500 + 底部 2px 主色线；未激活 `--ad-text-3`，hover `--ad-text`。
- **分段式**（类 `.ad-tabs-segmented`；报表周期、状态筛选、分段切换）：容器 `#e4e7ec` 底、4px 圆角、4px 内边距，项间 1px 竖向分隔线；项内边距 `5px 14px`、2px 小圆角，未选中项 `--ad-text-2` 500 字重、悬停加深浅灰底；激活项白底无边框 + `--ad-shadow-xs` + `--ad-primary` 600 字重并隐藏相邻分隔线；禁用项字 `--ad-text-disabled`、不可点击、`aria-disabled="true"`。
- 两个皮肤类都通过 `tabs.render({ className: 'ad-tabs-underline' })` 追加到 Layui 生成的 `.layui-tabs` 主容器上，结构与键盘行为仍由 Layui 负责。
- 页签数量徽标使用行内小号 12px 数字，不抢主色；异常数量用 danger，待审用 warning。

### 6.6 状态标签、进度、时间线

- `.ad-tag`：见 §2.3；12px/500，6px 圆角，可选 6px 圆点/小图标（14px）。
- Layui 进度条（页级/卡片）：轨道 `#eaecf0`，进度 `--ad-primary`（成功/风险场景可用语义色），高度：卡片 8px、详情 10px。
- 细进度条 `.ad-meter`：4–6px 高，圆角 999，轨道 `#eaecf0`，填充按状态取色（generating primary、pendingOutline warning、completed success/neutral、error danger）。
- 时间线 `layui-timeline`：轴线 `#eaecf0`；节点 8px：info `#98a2b3`、current/进行中 `--ad-primary`、warn `#f59e0b`、error `#d92d20`、success `#12b76a`；时间 12px `--ad-text-3`，标题 13px/500 `--ad-text`，说明 12px `--ad-text-3`。

### 6.7 弹层与反馈

- `layer.msg`：轻提示，约 2 秒自动关闭；深色底圆角 8px（保持 Layui 默认结构，仅圆角/字号微调）。
- `layer.confirm` / `layer.open`：白底、12px 圆角、`--ad-shadow-lg`、遮罩 `rgba(16,24,40,.45)`；标题 16px/600；底部按钮间距 8px，取消在左（次按钮）、确认在右（主按钮/危险按钮）。
- 成功弹层（创建任务）：**不再使用深色头部**，改为白底 + 顶部 `--ad-primary-soft` 图标圆（对勾）+ 标题 + 说明，信息块用 `--ad-surface-muted` 底。
- 表单校验：失败时在表单顶部显示可聚焦错误摘要（`role="alert"`、`tabindex="-1"`，列出错误字段并获焦；摘要内链接点击后聚焦对应字段），同时在字段下方显示内联错误；不仅靠 toast，也不弹 modal。
- 异步按钮（重新质检）：点击立即禁用 + 文案改为「进行中…」，完成后定稿为成功态并提示；期间不可重复触发。
- 加载：本地即时操作不加 loading；确实等待时用按钮 loading 或 `layer.load`；不闪屏。`layer.load(0/1/2)` 保持 Layui 官方透明无底色/无阴影外壳，不新增底板；仅通过 token 调色，指示色 `--ad-loading-indicator`（主色）、轨道 `--ad-loading-track`（浅蓝），在浅底/白底与深底上均保持清晰；`layer.msg` 的加载图标（icon 16）用同一主色；深色 `.layui-layer-hui` 统一为 `--ad-chart-tip` 底 + `--ad-chart-tip-text` 文字，加载图标切到 `--ad-loading-indicator-on-dark`；弹层异步按钮与 `.ad-spin` 按钮加载保留主/次/危险按钮原色并显示旋转指示，不再整体半透明。
- 壳层换页反馈：已访问页面隐藏缓存并复用，加载完成 180ms 淡入；未命中且等待超过 120ms 才显示顶部 3px 主色进度条 + 浅灰骨架屏，快速切换不闪现加载层；`config.preload` 默认只预热 `layout`，其余页面由悬停/聚焦链接按需预加载；移动端与 `saveData` 不自动预加载。壳层进度条/骨架屏不使用 `layer.load` 弹层，避免遮挡壳层顶栏与侧栏。

### 6.8 空态

`.ad-empty` 用于筛选无结果、列表为空、禁用数据缺失；文案说明发生了什么 + 下一步操作（如「重置筛选」），不使用 Emoji 或插画文件。

### 6.9 收起态快捷入口

- 侧栏收起为 68px 图标栏后，悬停或键盘聚焦带子项的一级菜单，在侧栏右侧 8px 处展开 248px 快捷面板。
- 面板：白底、1px `--ad-border`、8px 圆角、`--ad-shadow-lg`；左侧 8px 箭头指向触发菜单；顶部为父项图标 + 标题 + 「N 个入口」，下方列出全部可点击子项。
- 子项 36px 高、13px 字号、16px 图标；当前页使用 `--ad-sidebar-active-bg` 底、`--ad-sidebar-active-text` 字重 600、左侧 3px 主色条；hover 使用 `--ad-sidebar-hover`。
- 面板高度受视口限制，列表内部滚动；不改变侧栏宽度，不遮挡触发菜单。
- 键盘：`ArrowRight` / `ArrowDown` / 空格打开并聚焦首项；`ArrowDown` / `ArrowUp` / `Home` / `End` 移动；`Escape` / `ArrowLeft` 关闭并回到触发项。
- 移动端不使用快捷入口；展开侧栏时面板立即关闭。

---

## 7. Layui 组件映射表

| 界面元素 | 必须使用（Layui 2.13.9） | 皮肤/补充 |
|---|---|---|
| 页面骨架 | `layui-layout layui-layout-admin` + `layui-header` / `layui-side` / `layui-body` | 壳层由 `app.js` 注入；浅色皮肤覆盖 |
| 侧栏导航 | `layui-nav layui-nav-tree` + `layui-nav-item` | 白底、当前项 `--ad-primary-soft` 底 + 左侧 3px 主色条；分组标题模板样式 |
| 面包屑 | `layui-breadcrumb` | 13px；末级 `--ad-text`/500 |
| 通知/用户/工作区菜单 | `dropdown` 模块 | 面板圆角 10px + `--ad-shadow-sm` |
| 按钮 | `layui-btn` 系列 | 见 §6.1；行内操作 `.ad-link` |
| 输入框/文本域/下拉/单选/复选/开关 | `layui-input` / `layui-textarea` / `layui-select` / radio / checkbox（switch） | 见 §6.2；动态插入后 `form.render` |
| 表单校验 | `lay-verify` + `form.on('submit')` | 错误摘要 + 内联错误 + 聚焦首错 |
| 状态页签/信息 Tabs/日志筛选/报表周期/章节切换 | `tabs` 模块（`layui.tabs.render` / `tabs.on`） | 下划线式与分段式两套皮肤 |
| 数据表格 + 分页 + 复选 | `table` 模块（`data` 本地数据、`page`、`cols`、`templet`、`type:'checkbox'`） | 见 §6.4；空态 `text.none` |
| 静态表格 | `layui-table` | 概览摘要、报表明细（含 `tfoot` 合计） |
| 超轻提示/确认/弹层 | `layer.msg` / `layer.confirm` / `layer.open` | 见 §6.7 |
| 进度条 | `layui-progress` + `element.render('progress')` | 页级/卡片级；表格行内细条用 `.ad-meter` |
| 时间线 | `layui-timeline` | 节点颜色模板类 |
| 徽章/计数 | `layui-badge` 或模板 `.ad-tag`（软底标签） | 软底标签仅静态展示 |
| 头像/字母块 | `.ad-avatar` / `.ad-mark` | 圆形首字；圆角字母块 44/56px |
| 卡片 | `layui-card` 结构 + `.ad-card` 视觉类 | 白底 + 1px 边框，无默认投影 |
| 栅格 | `layui-row` / `layui-col-*` | 非对称分栏少量自定义 Grid |
| 迷你柱条（概览产出） | 纯 CSS 柱条（`aria-hidden`） | 柱色 `#bfdbfe`，末 3 根 `#2563eb` |
| 报表图表 | 本地 ECharts（仅 `datacenter.html` / `data-report.html` 引用，缺失时降级为进度条 + 明细表 + 数字摘要） | 色板见 §2.4 |

---

## 8. 图标映射

默认使用 **Layui 内置图标字体**（`layui-icon-*`，2.13.9 已验证 196 个字形），不引入 iconify/lucide/其他图标库；图标数量从简，优先文字按钮。尺寸三档：14 / 16 / 18px；颜色跟随语义/文字色；装饰性图标 `aria-hidden="true"`，仅图标按钮必须有 `aria-label`。

| 语义 | 图标类 | 位置 |
|---|---|---|
| 品牌标识 | `layui-icon-app` | 侧栏品牌方块（唯一品牌图形） |
| 仪表盘 | `layui-icon-console` | 页头/卡片（可选） |
| 创建 | `layui-icon-add-circle`、`layui-icon-addition` | 主按钮、添加人物 |
| 列表/任务 | `layui-icon-list`、`layui-icon-layouts` | 页头/卡片 |
| 树/层级 | `layui-icon-tabs`、`layui-icon-tree` | 页头 |
| 报表 | `layui-icon-chart`、`layui-icon-chart-screen` | 页头/图表 |
| 通知 | `layui-icon-notice` | 顶栏 |
| 用户/设置/退出 | `layui-icon-user`、`layui-icon-set`、`layui-icon-logout` | 顶栏/侧栏 |
| 方向 | `layui-icon-down`、`layui-icon-right`、`layui-icon-up`、`layui-icon-left` | 下拉、返回 |
| 搜索/重置/刷新 | `layui-icon-search`、`layui-icon-refresh`、`layui-icon-refresh-1` | 筛选、重试 |
| 下载/导出 | `layui-icon-download-circle`、`layui-icon-export` | 导出 |
| 播放/暂停 | `layui-icon-play`、`layui-icon-pause` | 任务操作 |
| 成功/通过 | `layui-icon-ok`、`layui-icon-ok-circle`、`layui-icon-success` | 状态、弹层 |
| 警示/错误/关闭 | `layui-icon-tips`、`layui-icon-close`、`layui-icon-delete` | 提示、弹层 |
| 编辑/阅读 | `layui-icon-edit`、`layui-icon-read`、`layui-icon-template-1` | 正文、审阅 |
| 时间/耗时 | `layui-icon-time` | meta、耗时 |
| 专注/全屏 | `layui-icon-screen-full`、`layui-icon-screen-restore` | 正文专注 |

规则：侧栏一级菜单使用 `config.js` 中配置的 Layui 图标；找不到合适图标时省略而非凑数，不引入第二套图标库。

---

## 9. 状态与反馈清单

| 场景 | 行为 |
|---|---|
| 普通成功操作 | `layer.msg`，约 2 秒 |
| 表单校验失败 | 顶部错误摘要获焦（`role="alert"`、`tabindex="-1"`）+ 字段内联错误；摘要链接可定位字段；不弹 modal |
| 重要/不可逆操作 | `layer.confirm` 或 `layer.open` 确认弹层（删除、批量停用、未保存离开） |
| 成功弹层 | `layer.open`（创建任务）：白底 + 主色软图标 + 信息列表 + 留在本页/进入详情 |
| 异步模拟 | 按钮禁用 + 文案切换，结束后定稿成功态 + `layer.msg` |
| 空态 | `.ad-empty` 说明 + 可执行动作 |
| 加载 | 本地即时操作无 loading；必要异步用按钮 loading / `layer.load` |

所有交互文案与代码结构以 [08-modules.md](08-modules.md) 为准。

---

## 10. 样式文件分区与类名约定

`admin.css` 固定顺序：① tokens（primitive / semantic / component）→ ② base（盒模型、字体、焦点）→ ③ shell（侧栏/顶栏/内容区/抽屉）→ ④ components（卡片、页头、banner、KPI、标签、进度、表格外观、空态、批量栏、表单、tabs skin）→ ⑤ layui overrides（按类名精确覆盖）→ ⑥ pages（仅页面特有布局）。

- 通用组件类统一复用（按 03 / 08 的 HTML 结构使用，不另起类名）：
  - 壳层与布局：`.ad-main`、`.ad-container`、`.ad-footer`、`.ad-nav-group`、`.ad-side-mask`；
  - 页头与卡片：`.ad-page-head`、`.ad-page-desc`、`.ad-page-actions`、`.ad-card`、`.ad-card-head`、`.ad-card-title`、`.ad-card-desc`、`.ad-banner`、`.ad-sub-title`、`.ad-paragraph`、`.ad-desc-list`；
  - KPI 与展示：`.ad-kpi-grid`、`.ad-kpi`、`.ad-kpi-top`、`.ad-kpi-label`、`.ad-kpi-icon`、`.ad-kpi-value`、`.ad-kpi-unit`、`.ad-tag`（`.ad-tag-primary` / `-success` / `-warning` / `-danger` / `-neutral`）、`.ad-tag-row`、`.ad-dot`、`.ad-dot-pulse`、`.ad-meter`、`.ad-meter-fill`、`.ad-meter-primary`、`.ad-meter-stack`、`.ad-tone-*`、`.ad-num`、`.ad-mono`、`.ad-link`、`.ad-link-strong`、`.ad-avatar`、`.ad-mark`（`.ad-mark-sm` / `.ad-mark-primary` 等 tone 修饰）；
  - 筛选与表格：`.ad-filters`、`.ad-search-field`、`.ad-filter-item`、`.ad-filter-result`、`.ad-tabs-filter`、`.ad-table-card`、`.ad-table-scroll`、`.ad-table-title`、`.ad-table-foot`、`.ad-cell-main`、`.ad-cell-sub`、`.ad-progress-cell`、`.ad-progress-meta`、`.ad-op-sep`、`.ad-bulk-bar`、`.ad-bulk-actions`；
  - 表单：`.ad-form`、`.ad-form-card`、`.ad-form-grid`、`.ad-form-actions`、`.ad-field`、`.ad-field-full`、`.ad-field-label`、`.ad-field-hint`、`.ad-field-error`、`.ad-required`、`.ad-switch-row`、`.ad-choice-group`、`.ad-choice`、`.ad-form-errors`、`.ad-form-errors-title`、`.ad-step-no`；
  - Tabs、时间线与编辑器：`.ad-tabs-underline`、`.ad-tabs-segmented`、`.ad-tabs-head`、`.ad-tab-btn`、`.ad-tab-panel`、`.ad-timeline`、`.ad-log-time`、`.ad-log-title`、`.ad-log-desc`、`.ad-editor`、`.ad-editor-foot`、`.ad-editor-meta`；
  - 弹层与图表：`.ad-layer`、`.ad-layer-flush`、`.ad-success`、`.ad-success-icon`、`.ad-success-desc`、`.ad-chart`、`.ad-chart-trend`（300px）、`.ad-chart-donut`（248px）、`.ad-chart-legend`、`.ad-legend-dot`、`.ad-legend-line`、`.ad-legend-primary`、`.ad-legend-warning`、`.ad-donut-wrap`、`.ad-donut-center`；`.ad-empty`。
  - 页面区段只写该页特有的布局差异，不重造按钮/卡片/标签。
- 不写工具类（禁止 Tailwind 式命名）；不新增与 Layui 冲突的类名；选择器限定在 `.ad-app` 下；`!important` 仅在覆盖 Layui 内联样式时使用并注释原因。
- tokens 定义区之外不写裸 hex（ECharts 配置的图表色板除外，以 §2.4 为准）。
- 所有过渡 150–200ms ease；`prefers-reduced-motion: reduce` 下关闭。
