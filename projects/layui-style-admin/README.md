# layui-style-admin · Layui 2.13.9 组件文档与中台模板

> 类 Layui 官方文档站（组件分组侧栏 + 面包屑 + 示例/代码切换 + 右侧页内目录），Cobalt Console 浅色主题：浅色侧栏 + 钴蓝主色 + 冷灰画布。桌面端侧栏可收起为 68px 图标栏；收起后悬停/聚焦一级菜单会展开快捷入口面板，直接进入该组全部子页。
> 官方 `layui.js` / `layui.css` / 字体保持原样，公共视觉覆盖限定在 `assets/css/admin.css` 的 `.ad-app` 作用域；综合实战页的页面专属 CSS / JS 内联在各自 HTML 中；纯静态、零构建、离线可用。

## 页面结构

| 文件 | 内容 |
|---|---|
| `index.html` | 快速开始：五步接入、页面骨架、文档目录与资源约定 |
| `layout.html` | 布局与壳层：浅色侧栏、多级菜单、面包屑、侧栏收起、响应式断点 |
| `elements.html` | 基础元素：色彩 token、字体阶梯、按钮、状态标签、头像、进度条、时间线 |
| `form.html` | 表单集合：原生控件（输入框/复选/单选/开关/文本域）、laydate 日期选择、自定义多选下拉、胶囊/卡片单选、动态成员、无障碍错误摘要、白底弹层提交 |
| `form-practice.html` | 表单综合实战业务：条件联动字段、Layui 复选框组、搜索多选下拉、laydate 日期范围、动态阶段明细与预算交叉校验、本地文件上传预览（`upload.render` `auto: false`）、实时摘要/完成度、错误摘要聚焦、白底回执弹层、三步创建向导；页面专属 CSS/JS 内联 |
| `table.html` | 数据查询与表格：`.ad-crud-card` 6 项查询条件、14 个数据字段 + 操作列、状态 Tabs 联动、分页/复选批量/行操作/空态、静态表；底部新增宽表示例（多级表头 + 左右固定列 + 数据区横向滚动） |
| `table-practice.html` | 表格数据综合实战业务：KPI 汇总、关键词/渠道/负责人/日期/金额区间查询、状态 Tabs 计数联动、table 分页与复选批量、行内状态流转、详情抽屉（内嵌走 `ad:drawer`）、新建订单弹层、列设置、CSV 导出与空态；页面专属 CSS/JS 内联 |
| `navigation.html` | 导航与 Tabs：`layui-nav`、面包屑、下划线/分段 Tabs、`afterChange` 用法、dropdown |
| `layer.html` | 弹层与反馈：Layui 官方 Layer 示例合集（信息框/页面/Iframe/Load/Tips/Prompt/Photos/位置/抽屉/皮肤/置顶）+ 异步按钮、日志筛选、layer.msg 消息类型 |
| `transfer.html` | 穿梭框组件：`transfer.render` 基础穿梭、`onchange` / `getData` 实时回显、`showSearch` 搜索过滤、禁用项、自定义标题与尺寸、配置与方法速查 |
| `admin-management.html` | 管理员管理实战：KPI 汇总、关键词/角色/部门筛选、状态 Tabs 计数、分页表格与响应式列、新增/编辑弹层校验、角色分配（内置超级管理员保护）、批量启停、详情抽屉与 CSV 导出；页面专属 CSS/JS 内联 |
| `permission-allocation.html` | 权限分配管理实战：角色列表搜索/切换/新增/删除、新增权限点（按上级自动判定层级并校验编码唯一）、Layui `tree` 三级权限树（勾选级联、全选/清空、展开收起、回显）、数据范围单选与自定义部门联动、未保存更改拦截与保存；页面专属 CSS/JS 内联 |
| `menu-management.html` | 菜单管理实战：树形列表展示目录/页面/按钮权限、关键词/类型/状态筛选与父级路径保留、展开收起、新增子菜单、编辑与上级循环校验、路由/权限标识唯一性校验、启停、显隐、递归删除与响应式列；页面专属 CSS/JS 内联 |
| `datacenter.html` | 数据中心与图表：概览横幅、KPI、ECharts 5.5.1 周期切换、堆叠条与明细汇总表 |
| `data-report.html` | 数据报表实战：异步加载 KPI 与骨架屏、请求令牌、周期/维度缓存、按需初始化 ECharts 趋势 / 渠道构成 / 渠道双线走势 / 品类四序列平滑折线（自定义 tooltip）、2,400 条明细虚拟滚动与防抖筛选、渠道/地区/品类多维汇总排行；页面专属 CSS/JS 内联 |
| `login.html` | 登录页示例：浅色中台画布（网格底纹 + 品牌陈述 + KPI 数据条）+ 右侧白底表单卡片，字段内联校验提示、记住登录与密码可见切换 |
| `register.html` | 注册页示例：沿用同一台中台画布与表单卡片，邮箱验证码倒计时、字段内联提示、密码一致性校验与协议确认 |

## 快速开始

- `file://`：直接双击 `index.html` 或任一页面 HTML。
- 本地静态服务：

  ```bash
  python -m http.server 8080
  ```

  访问 `http://localhost:8080/index.html`。

## 目录结构

```text
projects/layui-style-admin/
├── index.html / layout.html / elements.html / form.html / form-practice.html
├── table.html / table-practice.html / data-report.html / navigation.html / layer.html / transfer.html / datacenter.html
├── admin-management.html / permission-allocation.html / menu-management.html
├── login.html / register.html
├── docs/                        # 边界 / 设计系统 / 架构 / 模块手册（02–04、08）
└── assets/
    ├── vendor/layui/            # Layui 2.13.9 官方 dist（不修改）
    ├── vendor/echarts/          # ECharts 5.5.1（datacenter.html / data-report.html 引用）
    ├── css/admin.css            # Token + 基础 + 壳层 + 组件 + Layui 覆盖
    ├── css/docs.css             # 文档站版式：右侧目录、示例容器、代码块、API 表
    └── js/
        ├── config.js            # 品牌、菜单树、页面元信息、用户、preload
        ├── data.js              # 可选演示数据（仅表格/图表/弹层页加载）
        ├── app.js               # 壳层、路由缓存、预加载、快捷入口、反馈
        ├── docs-kit.js          # 示例预览 / HTML / JS 切换与复制
        └── pages/*.js           # 每页独立 IIFE 脚本
```

## 维护要点

- **新增文档页**：在 `config.js` 的 `menu` 与 `pages` 各加一条，新建 HTML 设置 `<body class="ad-app" data-page="key">`，引用 `layui.js → config.js → app.js → 页面脚本`；页面使用 `AdminData` 时再加载 `data.js`，含 `.ad-demo` 时再加载 `docs-kit.js`。`menu[].items[]` 支持 `children` 嵌套，`<1024px` 自动切换抽屉。
- **顶栏与侧栏**：桌面端可点击顶栏左侧按钮收起/展开侧栏（68px 图标栏）；品牌区高度与顶栏统一为 56px，分隔线对齐。
- **收起态快捷入口**：侧栏收起后，悬停/聚焦带子项的一级菜单，在右侧展开 248px 面板，列出该组全部入口并高亮当前页；支持方向键、空格、Esc，移动端不启用。
- **菜单无刷新切换**：`app.js` 拦截站内页面链接，左侧菜单、顶栏与收起状态保持不变，已访问页面以隐藏 iframe 缓存复用并淡入切换；地址记录为 `#/页面key` 并支持浏览器前进/后退。被内嵌的页面通过 `?embed=1` 跳过壳层注入，直接打开任一 HTML 仍显示完整壳层。
- **切换反馈与预加载**：`config.js` 的 `config.preload` 默认只预热 `layout`；鼠标悬停/键盘聚焦站内链接会按需预加载（含 iframe 内链接通过 `postMessage` 通知壳层）。未命中缓存且加载超过 120ms 时显示顶部进度条 + 骨架屏，快速完成不闪现加载层；加载完成后 180ms 淡入切换，重复访问直接命中缓存。
- **抽屉全页遮罩**：内嵌页面触发边缘抽屉时通过 `postMessage` 交由壳层打开（`.ad-layer-drawer`），抽屉贴合视口边缘且遮罩覆盖顶栏与侧栏；直接打开页面时仍使用本地 `layer.open`。
- **换肤 / 换品牌**：修改 `config.js` 的 `site` 与 `admin.css` 顶部 `:root` token（主色 `--ad-primary`、侧栏 `--ad-sidebar-bg` 等）。
- **可复制示例**：每个 `.ad-demo[data-demo]` 由 `docs-kit.js` 自动生成「示例预览 / HTML / JS」切换与复制按钮；JS 代码通过 `DocsKit.registerJs({ id: code })` 注册。
- **查询表格**：查询区与列表整合在 `.ad-crud-card` 内，条件表单为 `.ad-crud-form`（标签 + 白底输入框三列网格）；修改 `table.js` 的 `queryTasks()` 即可接入新字段或替换为接口请求。
- **宽表固定列**：`table-fixed` 示例位于 `table.html` 最底部，使用 Layui 原生 `fixed: 'left' / 'right'` + `rowspan` / `colspan` 多级表头；数据区横向滚动、左右固定列自动同步，数据来自 `data.js` 的 `addresses`。
- **穿梭框组件**：`transfer.html` 使用 Layui 原生 `transfer.render` 渲染两栏列表，`onchange` 配合 `transfer.getData(id)` 回显已选项；`showSearch` 搜索、`disabled` 禁用项、`title` / `width` / `height` 配置，`.ad-transfer-scroll` 容器保证窄屏下在卡片内横向滚动；主题覆盖集中在 `admin.css` 末尾 `.ad-app .layui-transfer*`。
- **登录 / 注册示例**：`login.html` 与 `register.html` 共用 `assets/js/pages/auth.js`，侧栏「页面示例」分组进入；页面主体为 `.ad-auth-frame` 满幅浅色中台画布：顶部品牌与状态栏、左侧大标题与数据条、右侧白色表单卡片、底部信息栏；`≤1180px` 收紧卡片与间距、`≤900px` 折为单列（`frame` 收窄居中）、`≤575px` 紧凑移动端；校验与操作反馈均就地显示在对应输入框下方（错误红框+内联提示、验证码发送提示、成功/忘记密码提示条），支持密码显示切换与验证码倒计时。
- **综合实战两页**：`form-practice.html` 与 `table-practice.html` 的页面专属 CSS / JS 直接内联在各自 HTML 内（`DocsKit.registerJs` 注册示例代码片段），不新增 `assets/js/pages/*.js`；表单页用 Layui `upload.render({ auto: false })` 只做本地预览，表格页使用 28 笔内存订单演示查询/KPI/Tabs/批量/抽屉/新建/列设置/导出全链路。
- **权限示例三页**：`admin-management.html`（12 位内存管理员、角色分配与内置超级管理员保护）、`permission-allocation.html`（5 个内置角色 + Layui `tree` 34 项叶子权限、数据范围与自定义部门校验、未保存拦截）与 `menu-management.html`（目录/页面/按钮树形菜单、筛选联动、新增子菜单、编辑校验、启停显隐与递归删除）均采用页面内联 CSS/JS；三页可通过菜单及页内链接在 iframe 壳层内无刷新切换。
- **数据报表**：`data-report.html` 使用固定种子生成 2,400 条内存明细，集中演示异步加载与请求令牌、周期/维度缓存、IntersectionObserver 按需初始化 ECharts、rAF 节流 resize/滚动、固定行高虚拟滚动与防抖筛选；接入真实接口时替换聚合与明细数据源即可。
- **体积**：`assets/css/admin.css` 约 80KB；公共 JS `config.js + app.js` 约 51KB；页面脚本最长 `table.js` 约 450 行。生产接入前请阅读 `docs/02-boundaries.md` 与 `docs/04-architecture.md`。
