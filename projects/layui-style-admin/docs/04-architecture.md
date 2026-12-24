# 04 · 目录规范与实现架构

> 约束：零构建、纯静态、可直接 `file://` 运行；壳层单一来源；页面脚本直连 Layui，不做组件封装层；常用交互按 [08-modules.md](08-modules.md) 的可复制模块范式实现。
> 相关文档：[01-requirements.md](01-requirements.md)、[02-boundaries.md](02-boundaries.md)、[03-design-system.md](03-design-system.md)、[05-page-spec.md](05-page-spec.md)、[06-acceptance.md](06-acceptance.md)、[08-modules.md](08-modules.md)

---

## 1. 目录规范（实现阶段创建）

```text
projects/layui-style-admin/
├── README.md                       # 项目说明 + 使用指南（换品牌 / 加菜单 / 新增页面）
├── docs/                           # 需求/设计/页面/验收/模块手册（01–08）
├── 参考原型html/                    # 只读参考，不动
├── index.html                      # 入口页：meta refresh 跳转到 home.html
├── home.html                       # 运营工作台
├── create-task.html                # 创建创作任务
├── tasks.html                      # 任务管理
├── task-detail.html                # 任务详情
├── outline.html                    # 大纲审阅
├── reports.html                    # 创作报表
└── assets/
    ├── vendor/
    │   └── layui/                  # Layui 2.13.9 官方 dist 原样存放
    │       ├── css/layui.css
    │       ├── font/
    │       ├── layui.js
    │       └── （其余官方随包文件，以下载包实际内容为准）
    ├── css/
    │   └── admin.css               # 唯一模板样式：三层 token + 壳层 + 通用模块类 + Layui 皮肤覆盖 + 页面区段（Cobalt Console 浅色设计系统）
    └── js/
        ├── config.js               # 站点/菜单/页面元信息/用户/页脚（单一来源）
        ├── data.js                 # 演示数据（单一来源，标注 demo）
        ├── app.js                  # 壳层渲染 + 菜单高亮 + 侧栏抽屉 + 少量公共辅助
        └── pages/
            ├── home.js
            ├── create-task.js
            ├── tasks.js
            ├── task-detail.js
            ├── outline.js
            └── reports.js
```

规则：

- 不创建 `package.json`、`node_modules`、构建配置、`src/` 目录。
- 文件名小写 + 连字符（`create-task.html`、`create-task.js`）；与原型文件名保持一致，便于对照。
- 页面全部放项目根目录，资源全部放 `assets/`；不使用 `pages/` 存放 HTML（减少路径层级，`file://` 与静态服务器行为一致）。
- 若最终确认引入图表库（07-1），仅增加 `assets/vendor/echarts/`（版本锁定，原样存放），且只在 `reports.html` 引入。
- 不新增图片资源；品牌标识、头像字母块、图标全部用 CSS + Layui 图标字体实现。

---

## 2. 文件职责

| 文件 | 职责 | 不做什么 |
|---|---|---|
| `index.html` | 入口重定向到 `home.html` | 不放内容 |
| 6 个页面 HTML | 声明 `data-page`、写 `.layui-body` 内的页面静态结构与文案、按固定顺序引脚本 | 不写侧栏/顶栏 HTML、不写 `<style>`、不写内联事件、不写业务逻辑 |
| `config.js` | 定义 `window.AdminConfig`：站点信息、工作区、菜单分组与菜单项（含链接、图标、徽标 key）、页面元信息、当前用户、额度卡文案、通知演示文案、页脚签名 | 不放演示业务数据、不做 DOM 操作 |
| `data.js` | 定义 `window.AdminData`：任务、首页汇总、待办、质量、大纲、任务详情、报表数据 | 不依赖 Layui、不发起请求、不写随机逻辑（创建任务 ETA 除外在页面脚本） |
| `app.js` | 读取 `AdminConfig` + `AdminData` 渲染壳层；按 `data-page` 设置标题/面包屑/菜单高亮/顶栏状态；初始化壳层交互（dropdown、小屏抽屉）；暴露极少量公共方法（见 §5） | 不含页面业务逻辑；不封装 Layui 模块；不提供事件总线/状态管理 |
| `admin.css` | 全部模板样式：按 03 的 Cobalt Console 浅色主题重设计，含通用 `.ad-*` 模块类与 Layui 组件皮肤 | 不改 `layui.css`；不写页面专属散落色值 |
| `pages/<name>.js` | 页面内交互：按 [08-modules.md](08-modules.md) 的 M-02～M-08 模块范式组合实现（表单联动/错误摘要、表格渲染/筛选、Tabs、日志筛选、弹层、模拟状态）；局部渲染用 Layui + 原生 DOM | 不操作其他页面 DOM；不重复渲染壳层；不定义公共组件；不新造状态管理 |
| `docs/08-modules.md` | 可复制模块手册（M-01～M-08）：每模块的 HTML 结构 + 具体 JS 使用代码 + 数据契约 + 边界 | 不引入运行时组件封装；与示例页实现保持同一写法 |
| `assets/vendor/layui/` | Layui 2.13.9 官方资源 | 禁止手改；升级需单独评审并同步文档 |

---

## 3. 页面骨架与脚本加载

每个页面遵循同一结构（完整可复制骨架见 [08-modules.md](08-modules.md) M-01）：

1. `<html lang="zh-CN">`，`<head>` 含 UTF-8、viewport、`<title>`（由壳层按配置覆盖）、`assets/vendor/layui/css/layui.css`、`assets/css/admin.css`。
2. `<body class="ad-app" data-page="<pageKey>">` 内是 `.layui-layout.layui-layout-admin` 容器：
   - 壳层挂载点（`app.js` 在此注入顶栏与侧栏）；
   - `.layui-body` 内为 `.ad-main > .ad-container`，首块统一为 `.ad-page-head`（标题/描述/操作区，无英文眉标），其后按 05 的区块顺序排列并复用 08 的模块 HTML。
3. 页面底部按固定顺序引入脚本：

| 顺序 | 脚本 | 说明 |
|---|---|---|
| 1 | `assets/vendor/layui/layui.js` | 核心模块库（官方 dist 单文件） |
| 2 | `assets/js/config.js` | 同步定义全局配置对象 |
| 3 | `assets/js/data.js` | 同步定义全局演示数据对象 |
| 4 | `assets/js/app.js` | 同步完成壳层 DOM 注入，随后用 `layui.use(['element','dropdown'], ...)` 初始化壳层组件；注册公共方法 |
| 5 | `assets/js/pages/<page>.js` | 页面脚本，内部 `layui.use([...], ...)` 执行页面初始化 |

约定：

- 全部为普通 `<script src>`，不用 `type="module"`、不用 `defer/async`（保证顺序）。
- 模板自有全局对象只允许：`AdminConfig`、`AdminData`、`AdminApp` 三个（第三方库全局对象如 `echarts` 除外），页面脚本用 IIFE 包裹，避免变量泄漏。
- 页面不依赖外部网络资源；`reports.html` 若引入图表库，仅在该页加载 1 个本地脚本，且需在 `reports.js` 执行前加载。
- 壳层注入是同步的（`app.js` 在 DOM 末尾执行，DOM 已就绪）；Layui 组件在注入后调用 `element.render` / `dropdown` 重新渲染，保证动态插入的导航/下拉/面包屑生效。
- `document.title` 由 `app.js` 根据页面元信息设置，HTML 中的 `<title>` 写默认值仅作兜底。

---

## 4. 配置与数据约定

### 4.1 `config.js`（`window.AdminConfig`）字段

| 字段 | 说明 |
|---|---|
| `site` | `name`（墨衡 AI）、`subtitle`（中台模板）、`logoIcon`（Layui 图标类，默认 `layui-icon-app`）、`titleSuffix`（用于 `document.title` 组合） |
| `workspace` | `mark`（星）、`name`（星野文学 · 运营中心）、`plan`（企业版 / 内容运营组） |
| `menu` | 数组：`{ group, items: [{ key, title, href, icon?, badgeKey?, badgeTone?, dotKey? }] }`；`key` 与页面 `data-page` 对应；`icon` 可选，侧栏菜单默认不显示图标（模板较轻量）；`badgeTone` 取 `warning` / `danger` / `neutral` |
| `pages` | 以 pageKey 为键：`{ title, breadcrumb: [{ text, href? }], status?: { tone: 'success'|'warning'|'neutral', text } }` |
| `user` | `name`（许澄）、`initial`（许）、`role`（内容运营管理员 / 顶栏管理员可配置为 `headerRole`）、`avatarTone` |
| `quota` | `label`（本月算力额度）、`percent`（68）、`note`（已消耗 1,280 万 token，剩余约 602 万） |
| `notice` | `unread`（true）、`emptyMessage`（暂无新通知（演示））、`items`（占位，可空） |
| `userMenu` | 用户下拉项（个人设置、退出登录）与它们的演示提示文案 |
| `footer` | 模板签名默认文案（页面可覆盖，例如工作台的更新时间） |

徽标/圆点数量不写死在 `config.js`：`badgeKey` / `dotKey` 指向 `data.js` 中的计数（如 `counts.pendingOutline`、`counts.generating`），由 `app.js` 渲染时填入；菜单项不存在对应数据时可不配置 badge。

### 4.2 `data.js`（`window.AdminData`）结构

| 字段 | 内容 |
|---|---|
| `counts` | 由 `app.js` 按 `tasks` 状态统计（`generating` / `pendingOutline` / `completed` / `paused` / `error`，与 `task.status` 取值一致），供侧栏徽标、首页、任务页共用；避免在多处手写 |
| `summary` | 首页：`date`、`greeting`、`dailyOutput`（数值/单位/环比/7 根柱比例）、`kpis`（前 3 张卡）、`quality`（均分/涨幅/进度/3 指标）、`recentCompleted`（或取 `tasks` 中已完成前 3 条）、`todayCompleted`、`monthlyRate`（任务页快速指标）、`quotaPercent` 等 |
| `pending` | 首页「待你处理」列表：`{ title, meta, tone, icon, href }`；初始 5 条 = 4 条大纲待审 + 1 条异常中断，与 `tasks` 中待审大纲/异常数量一致 |
| `tasks` | 12 条任务：`id`（如 `NOV-20261029-041`）、`title`、`mark`、`markTone`、`genre`、`author`、`chaptersDone`、`chaptersTotal`、`percent`、`percentLabel?`、`progressTone?`、`progressNote`、`qualityScore`、`qualityNote`、`qualityTone`、`status`（generating/pendingOutline/completed/paused/error）、`updatedAt`、`updatedNote`、`updatedTone?`、`href?`、`retryMessage?`、`eta?`、`words?`、`model?` 等；按 02 §5：生成中 3 / 待审大纲 4 / 已完成 3 / 已暂停 1 / 异常 1。字段与 [08-modules.md](08-modules.md) M-04 的 templet 完全对应 |
| `home` | 首页「正在生成」3 条（与 `tasks` 生成中状态联动，可直接从 `tasks` 派生）及「队列中还有 1 个任务等待算力调度」提示文案 |
| `taskDetail` | 《长夜万灯》：标题、状态、标签、meta、进度（percent、27/60 等）、4 项实时指标、4 阶段状态、章节（25–28 可预览 + 29/30 待生成，含 `no`/`volumeName`/`title`/`status`/`targetWords`/`wordsLabel`/`duration`/`consistency`/`paragraphs[]`/`pending?`）、任务信息行、设定（标签、梗概、世界观、人物）、大纲卷摘要、告警提示、日志（8 条，`level: info|warn|error`、`current?`）、异常（2 条）、重试策略、自动重试/失败转人工/未处理数、页脚更新时间。字段与 [08-modules.md](08-modules.md) M-07 完全对应 |
| `outline` | `book`（书名、作者、题材、章数、总字数、版本标签、生成时间、等待时长、meta 行）、状态标签、指标（一致性/风险 2/预期耗时 `1 时 32 分`）、`riskNodes`（2，横幅风险节点与一致性检查共用）、预计消耗（¥ 57.60）、质量阈值、风险文案、`todayApproved`（7）、`updatedAt`；`volumes`（3 卷：罗马数字、卷名、章数、简介、起止章、关键章节编号列表、note）；`chapters`（9 个关键章：编号、所属卷、实际章号、标题、短摘要、计划字数、出场人数、一致性分、riskType、梗概、节拍数组、人物/伏笔标签、审阅提示）；`baseline`（标签、核心设定、人物、世界规则）；`consistency`（4 项分数与文案）；`reviewLogs`（4 条）；待审数从 `counts.pendingOutline` 取 |
| `reports` | `updatedAt`、默认周期 `'30'`、`ranges`（`'7'`/`'30'`/`'90'` 各自：tasks、completed、rate、words、avgWords、onTime、late、lateNote、avgDelay、time、timeDelta、cost、costPerK、modelShare、rateTag、trend、totalCost、costBreakdown[4]、labels、production[]、completion[]）、`genreChart`（5 题材：千字成本、单章耗时）、`consumption`（周期内总调用、缓存命中、堆叠占比与 5 项明细、千字成本、平均重试次数）、`genres`（5 行明细）与 `genreTotals`（合计行，须与明细汇总一致） |
| `createTask` | 表单选项：作者列表、题材列表、目标读者、发布渠道、单章字数档位、模型、质量阈值、大纲审核方式、初始值（标题/梗概/世界观/文风）、初始人物卡片 2 张、示例补全文本、新增人物占位文案、流程 4 步、安全提示、额度提示、`rates`（每章耗时分钟数 2.25、每章成本 1.44）、`monthBudget`（1290）、`nextTaskNo`（成功弹层展示用编号）、成功弹层文案 |
| `messages` | 各演示操作的提示文案集中管理（避免文案散落在脚本与 HTML 中；可按页面分组） |

约定：

- 数据时间戳固定（演示语境 2026-10-29），不随当前日期变化（07 决策项 8）。
- 计数字段优先派生；只有无法从列表汇总的演示文案数字（如「今日完成 12 本」「今日已通过 7」）预置在 `data.js` 并保持与文案一致。
- 页面脚本通过纯函数从 `AdminData` 读取/派生，不直接改写 `AdminData`（页面内状态可保存在脚本局部变量或重新计算；大纲页侧栏徽标通过 `AdminApp.updateNavBadge` 更新）。

---

## 5. `app.js` 公共接口（保持最小）

| 方法 | 作用 |
|---|---|
| 自动执行 | 读取 `document.body.dataset.page` → 校验配置 → 注入顶栏/侧栏 → 渲染菜单徽标/圆点（取自 `AdminData.counts`）→ 设置标题、面包屑、状态文案、菜单高亮 → 初始化壳层交互（dropdown、面包屑、小屏抽屉） |
| `AdminApp.updateNavBadge(key, options)` | 更新/隐藏指定菜单项的徽标文案与语气（仅大纲页整本通过后调用：`待审` 数量 -1，最低 0）。不提供其他状态同步。 |
| `AdminApp.openSidebar()/closeSidebar()` | 仅壳层内部抽屉使用，页面脚本不调用 |

- **不提供** `msg/confirm/open` 包装方法：页面脚本直接调用 `layer.msg/confirm/open`。
- **不提供** 表单/表格/校验/模板封装：直接使用 Layui `form/table/element/laytpl`。
- 不引入全局事件总线；页面脚本之间无通信（跨页通过跳转）。

---

## 6. `admin.css` 约定

- 顶部：三层 `--ad-*` token（primitive → semantic → component，见 03 §2）；token 定义区之外不写裸 hex（ECharts 图表色板按 03 §2.4 除外）。
- 分区顺序固定：`tokens` → `base`（仅必要的盒模型/滚动/焦点规则）→ `shell`（浅色侧栏/顶栏/内容区/抽屉）→ `template elements`（页头、卡片、浅色横幅、KPI、标签、细进度条、头像、表单/错误摘要、Tabs 皮肤、时间线皮肤、空态等通用 `.ad-*` 模块类）→ `layui overrides`（按类名精确覆盖，限定在 `.ad-app` 下）→ `pages`（按页面分节，仅该页特有样式）。完整类名沿用 03 §10 与 08 各模块。
- 类名 `ad-` 前缀；不写工具类；不使用深度/祖先通配覆盖（如 `.ad-app *`）。
- 样式只服务 03 的 Cobalt Console 浅色主题：白底侧栏/顶栏、无深色横幅、卡片默认无投影、单一主色 + 语义色；不引入原型配色。
- 媒体查询断点：`1024px`、`992px`、`768px`、`576px`（与 Layui 栅格断点对齐，抽屉断点固定 `1024px`）。
- 不引入 CSS 预处理器语法（无嵌套、无变量混入）；CSS 自定义属性即 token。
- 所有页面共享同一份 `admin.css`，不为单页新建独立 css 文件（超过约 1000 行再评估拆分）。

---

## 7. 页面脚本约定

1. 每个页面脚本是一个 IIFE：`layui.use([...依赖], function () { ... })`；依赖按需声明（如 `form`、`table`、`element`、`layer`、`laytpl`）。
2. 事件用 `lay-filter`（`form.on('select(...)')`、`table.on('tool(...)')`、`table.on('checkbox(...)')`、`form.on('submit(...)')` 等）或容器委托；不写内联事件。
3. DOM 渲染：
   - 静态内容在 HTML 中直接写（Layui 样式类）。
   - 数据驱动列表/表格：优先 Layui `table`（任务页，templet 见 08 M-04）与 Layui 模板 `laytpl` / 原生 DOM API（`createElement` + `textContent`）。表格 templet 等必须返回 HTML 字符串时，动态字段必须经统一 `esc()` 转义（见 08 通用约定）；禁止拼接来自输入/可编辑区域的字符串为 HTML。
4. 表单：页面加载后对动态插入/修改的控件调用 `form.render(...)`；提交走 Layui 校验事件 + 08 M-05 的错误摘要/内联错误范式，演示提交在回调中 `return false` 阻止真实提交。
5. 状态：页面内状态（当前筛选、当前页签、当前章节、暂停标志、已通过集合、当前报表周期）保存在模块作用域变量；需要重绘时调用 Layui 的 `reload`/局部更新；不写入 `localStorage`。
6. 异步模拟：使用 `setTimeout` 时必须保证按钮已禁用、只执行一次（见 08 M-06）；不在卸载后操作 DOM（单页生命内可接受）。
7. 可访问性：表单校验失败时错误摘要 `role="alert"` 获焦、字段 `aria-invalid` / `aria-describedby` 正确设置（08 M-05）；动态更新状态标签时同步更新必要 `aria` 属性（`layer.msg` 承担即时提示）；图标按钮在 HTML 中写好 `aria-label`。
8. 模块复用：列表/查询 = M-03 + M-04；表单/提交 = M-05 + M-06；详情/日志 = M-02 + M-07；报表 = M-08；不复制粘贴出第二套命名或样式。

---

## 8. `file://` 运行约束

| 禁止 | 原因 | 替代 |
|---|---|---|
| `fetch` / `XMLHttpRequest` 读取本地 JSON | `file://` 受 CORS 限制 | 数据放 `data.js` 全局对象 |
| `<script type="module">` | `file://` 下模块加载受限 | 普通脚本 + IIFE |
| `import` / 动态 `import()` | 同上 | 全局对象 `AdminConfig/AdminData/AdminApp` |
| Service Worker / Web Worker | `file://` 不可用 | 不需要 |
| 绝对路径 `/assets/...` | 双击打开时根路径错误 | 全部使用相对路径 `assets/...` |
| 外链 CDN | 离线不可用、违反硬约束 | 本地 `assets/vendor/` |
| `history.pushState` 假路由 | 无服务器支持 | 普通 `<a href="xxx.html">` 跳转 |

---

## 9. 扩展指南（须写入 README）

### 9.1 新增一个页面（5 步 + 1 步验证）

1. 复制任一现有页面（如 `home.html`）为新文件 `xxx.html`，或直接按 [08-modules.md](08-modules.md) M-01 的页面骨架新建；保留 `<head>` 资源引用、`.layui-layout-admin` 容器、壳层挂载点与底部脚本顺序。
2. 将 `<body data-page="xxx">` 改为新 key；在 `.ad-main > .ad-container` 写入页面内容（首块为 M-02 的 `.ad-page-head`，无英文眉标），`<title>` 写兜底标题。
3. 在 `config.js` 的 `pages` 增加元信息（标题、面包屑、可选顶栏状态），需要出现在导航时在 `menu` 增加菜单项（`icon` 可选，默认纯文字）。
4. 按页面类型从 08 复制模块 HTML 与 JS（列表页 = M-03 + M-04；表单页 = M-05 + M-06；详情页 = M-02 + M-07；报表页 = M-08），把 `lay-filter` / 容器 `id` / `lay-event` 改成页面唯一值；新建 `assets/js/pages/xxx.js` 并在 HTML 底部引入。
5. 若需要新数据，加入 `data.js`（字段按 08 数据契约）；优先复用 `.ad-*` 通用类与 `admin.css` token，确实需要页面特有布局时才追加到 `admin.css` 的 `pages` 分区并加注释。
6. 打开页面检查菜单高亮、标题、面包屑、无控制台报错、移动端无整页横向滚动。

### 9.2 换品牌 / 换主题

1. `config.js`：`site`、`workspace`、`user`、`quota`、`menu`、`footer`。
2. `admin.css` 顶部三层 token：主色阶（默认钴蓝）、中性色阶、语义色、圆角/阴影/焦点环（见 03 §2）；只改 token 即可换主题色，不动组件结构。
3. 删除或替换 `pages/*.js` 与 `data.js` 中的示例业务（公共层 `app.js` 不含业务词）；示例页与 08 模块手册可保留作为用法参考。
4. 若删掉示例页数据，检查 `data.js` 中 `counts` 派生仍能工作。

### 9.3 接入真实后端（后续）

- 保持页面 HTML/脚本与 08 模块范式不变，将 `data.js` 的静态数据替换为接口返回后的同结构对象，再调用页面初始化函数；或在页面脚本初始化前完成数据装载。
- 列表页替换点为 08 M-03 `queryTasks()` + M-04 `table.render` 的 `data`（可改为 `url` + `where`）；表单提交替换点为 M-05 `form.on('submit(...)')` 回调内的载荷组装；弹层/校验/样式不变。
- 设计时不在本期提前预留抽象层/适配器。

---

## 10. 体积与质量守卫（实现与评审时检查）

- `admin.css` ≤ 60KB、公共 JS 合计 ≤ 60KB、页面脚本 ≤ 300 行/页（未压缩）。
- 文本检索应确认：无 `tailwind`、`iconify`、`lucide`、`onclick=`、`onchange=`、`alert(`、`confirm(`（原生）、`innerHTML =` 拼接用户输入、`http://` / `https://` 运行期资源引用（注释/文档链接除外）、无 `ONE-CLICK CREATION` / `PRODUCTION INSIGHTS` / `NOVEL OPERATIONS` 等英文大写眉标、无原型深色侧栏/深色横幅样式（`#0b1220`、`#0f172a` 等）。
- 每页控制台无报错、无 404（Network 面板只有本地文件）；按 08 复制的模块代码与页面实际代码一致（无 TODO/伪代码）。
- 任何页面在 `file://` 与 `python -m http.server` 两种方式下均能正常渲染。
