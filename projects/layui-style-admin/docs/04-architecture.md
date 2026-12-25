# 04 · 目录规范与实现架构

> 约束：零构建、纯静态、可直接 `file://` 运行；壳层单一来源；页面脚本直连 Layui，不做组件封装层；常用交互按 [08-modules.md](08-modules.md) 的范式实现。
> 相关文档：[02-boundaries.md](02-boundaries.md)、[03-design-system.md](03-design-system.md)、[08-modules.md](08-modules.md)

---

## 1. 目录结构

```text
projects/layui-style-admin/
├── README.md                       # 使用、维护与交付说明
├── docs/                           # 边界 / 设计系统 / 架构 / 模块手册（02–04、08）
├── index.html                      # 快速开始（壳层内首页）
├── layout.html                     # 布局与壳层
├── elements.html                   # 基础元素
├── form.html / form-practice.html  # 表单集合 / 表单综合实战
├── table.html / table-practice.html# 查询表格 / 表格综合实战
├── datacenter.html / data-report.html
├── navigation.html / layer.html / transfer.html
├── admin-management.html / permission-allocation.html / menu-management.html
├── login.html / register.html
└── assets/
    ├── vendor/
    │   ├── layui/                  # Layui 2.13.9 官方 dist，原样存放
    │   └── echarts/                # ECharts 5.5.1，仅图表页引用
    ├── css/
    │   ├── admin.css               # 主题 token + 壳层 + 通用模块 + Layui 覆盖
    │   └── docs.css                # 文档站版式：目录、示例容器、代码块、API 表
    └── js/
        ├── config.js               # 站点/菜单/页面元信息/用户/页脚/preload
        ├── data.js                 # 可选演示数据（仅需要 AdminData 的页面加载）
        ├── app.js                  # 壳层、路由缓存、预加载、快捷入口、反馈
        ├── docs-kit.js             # 示例预览 / HTML / JS 切换与复制
        └── pages/*.js              # 单页脚本
```

规则：

- 不创建 `package.json`、`node_modules`、构建配置、`src/` 或 `dist/`。
- 页面 HTML 全部在项目根目录；资源全部在 `assets/`；路径使用相对地址，保证 `file://` 可用。
- `assets/vendor/layui/` 与 `assets/vendor/echarts/` 禁止手改；升级必须单独评审。
- 6 个综合实战页的页面专属 CSS / JS 内联在各自 HTML 中；其余页面脚本放在 `assets/js/pages/`。

---

## 2. 文件职责

| 文件 | 职责 | 不做什么 |
|---|---|---|
| 页面 HTML | 声明 `data-page`、写 `.layui-body` 内的页面结构、按顺序引脚本 | 不写侧栏/顶栏 HTML、不写内联事件 |
| `config.js` | `window.AdminConfig`：站点、工作区、菜单树、页面元信息、用户、通知、页脚、`preload` | 不放业务数据、不做 DOM 操作 |
| `data.js` | `window.AdminData`：任务、报表、地址等演示数据；仅 `table.html`、`datacenter.html`、`layer.html` 需要 | 不依赖 Layui、不发请求 |
| `app.js` | 渲染壳层；设置标题/面包屑/菜单高亮；管理 `#/pageKey` 路由、隐藏 iframe 缓存、预加载、慢加载反馈；收起态快捷入口；暴露极少公共方法 | 不含页面业务逻辑；不封装 Layui 模块 |
| `admin.css` | 全部主题样式：三层 token、壳层、通用 `.ad-*` 模块、Layui 组件皮肤 | 不改 `layui.css`；不写页面专属散落色值 |
| `pages/<name>.js` | 页面脚本：`layui.use([...], ...)` + 原生 DOM / Layui 组件 | 不操作其他页面 DOM；不重复渲染壳层 |
| `docs-kit.js` | 在 Layui 渲染前捕获示例 HTML，生成预览/HTML/JS 切换与复制 | 不做组件封装、不参与业务状态 |
| `docs/08-modules.md` | 可复制模块手册：结构 + JS + 数据契约 + 边界 | 不引入运行时组件封装 |

---

## 3. 页面骨架与脚本加载

页面主体统一为：

```html
<body class="ad-app" data-page="pageKey">
  <div class="layui-layout layui-layout-admin">
    <div class="layui-body">
      <main class="ad-main">
        <div class="ad-container"><!-- 页面内容 --></div>
      </main>
    </div>
  </div>
</body>
```

底部脚本顺序：

| 顺序 | 脚本 | 说明 |
|---|---|---|
| 1 | `assets/vendor/layui/layui.js` | 官方核心 |
| 2 | `assets/js/config.js` | 全局配置 |
| 3 | `assets/js/data.js` | **可选**；页面使用 `AdminData` 时才加载 |
| 4 | `assets/js/app.js` | 注入壳层、绑定路由/预加载/快捷入口 |
| 5 | `assets/js/docs-kit.js` | **可选**；页面含 `.ad-demo` 或需要示例复制时加载 |
| 6 | 页面脚本 / 内联脚本 | `layui.use([...], ...)` |

约定：

- 使用普通 `<script src>`，不用 `type="module"`、`defer`、`async`，保证顺序。
- 模板自有全局对象只允许：`AdminConfig`、`AdminData`、`AdminApp`、`DocsKit`。
- 页面脚本用 IIFE 包裹；不新增第二套状态管理或事件总线。
- `document.title` 由 `app.js` 按页面元信息覆盖；HTML `<title>` 只作兜底。

---

## 4. 配置与数据约定

### 4.1 `config.js` (`window.AdminConfig`)

| 字段 | 说明 |
|---|---|
| `site` | `name`、`subtitle`、`version`、`logoIcon`、`titleSuffix` |
| `workspace` | 工作区切换展示与演示文案 |
| `menu` | 菜单分组：`{ group, items: [{ key, title, href, icon?, children?, badgeKey?, dotKey? }] }` |
| `pages` | 页面元信息：`{ title, crumb: [{ text, href? }], status?: { tone, text } }` |
| `user` | 当前用户：`name`、`initial`、`role`、`headerRole`、`avatarTone` |
| `notice` / `userMenu` | 通知与用户下拉的演示文案 |
| `footer` | 默认页脚文案 |
| `preload` | 桌面空闲预加载的页面 key 数组；默认 `['layout']`，其余依赖悬停/聚焦预加载 |

- `pages` 的 key 必须与页面 `data-page` 一致；`menu` 的 `href` 必须对应根目录 HTML。
- `badgeKey` / `dotKey` 指向 `AdminData.counts`；不加载 `data.js` 的页面不显示数量徽标。
- 菜单支持一级直接页面和一级父项 + 二级子项；收起态快捷入口会列出父项下全部可点击子项。

### 4.2 `data.js` (`window.AdminData`)

| 字段 | 用途 |
|---|---|
| `counts` | 任务状态计数，供壳层徽标/圆点 |
| `summary` / `reports` | 数据中心与图表演示 |
| `tasks` | 查询表格演示 |
| `taskDetail` | 弹层/日志演示 |
| `addresses` | 宽表固定列演示 |

约定：

- 页面脚本只读 `AdminData`，页面内状态保存在脚本作用域。
- 演示数据时间戳固定，不随当前日期变化。
- 接入真实接口时，用同结构对象替换全局数据，或改为页面脚本内异步加载；不为此预建抽象层。

---

## 5. 壳层实现

### 5.1 渲染与路由

- `app.js` 读取 `document.body.dataset.page`，从 `AdminConfig.pages` 取标题/面包屑/状态文案，注入顶栏、侧栏、移动端抽屉与遮罩。
- 站内链接被拦截，按 `key → href` 映射切换页面；地址记录为 `#/pageKey`，支持前进/后退与直接打开子页面。
- 首次访问的页面用隐藏 iframe 加载（`?embed=1` 跳过壳层注入）；同一文档会话内复用缓存，刷新即重置。
- 已访问页面切换时直接激活缓存 iframe；未命中时加载超过 120ms 才显示顶部进度条 + 骨架屏，完成后 180ms 淡入。
- 中断路由安全：加载中的旧页面即使稍后完成，也不会覆盖当前页面。

### 5.2 预加载

- `config.preload` 仅在桌面端空闲时错峰预加载；默认只预热最轻的 `layout`。
- 鼠标悬停/键盘聚焦站内链接会在 120ms 后预加载目标页。
- 内嵌 iframe 内的链接通过 `postMessage` 通知壳层预加载或导航；消息来源必须属于已缓存 iframe，且校验同源（`file://` 允许 `null` origin）。

### 5.3 收起态快捷入口

- 桌面端侧栏收起为 68px 图标栏后，悬停或键盘聚焦带子项的一级菜单，会在侧栏右侧展开快捷入口面板。
- 面板列出该父项下全部可点击子项，当前页高亮；点击直接切换并关闭面板。
- 键盘：`ArrowRight` / `ArrowDown` / 空格打开并聚焦首项，`ArrowDown` / `ArrowUp` / `Home` / `End` 在面板内移动，`Escape` / `ArrowLeft` 关闭并回到触发项。
- 移动端抽屉不使用快捷入口；展开侧栏后自动关闭面板。

### 5.4 公共方法

| 方法 | 作用 |
|---|---|
| `AdminApp.updateNavBadge(key, options)` | 更新/隐藏指定菜单项徽标 |
| `AdminApp.openSidebar()` / `closeSidebar()` | 移动端抽屉控制，页面脚本通常不调用 |
| `AdminApp.toggleCollapse()` | 切换桌面侧栏收起态 |

不提供 `layer` 包装、表单/表格封装、全局事件总线。

---

## 6. `admin.css` 约定

- 顶部三层 token：primitive → semantic → component；组件样式使用语义变量，不写裸 hex。
- 分区顺序：`tokens` → `base` → `shell` → `components` → `layui overrides` → `pages`。
- 类名以 `ad-` 前缀；Layui 覆盖必须限定在 `.ad-app` 下，按类名精确覆盖。
- 断点：`1279px`、`1023px`、`767px`；桌面收起/移动抽屉断点固定 `1024px`。
- 不引入预处理器、CSS Module、工具类框架；CSS 自定义属性即 token。
- 所有页面共享一份 `admin.css`；页面专属样式只允许出现在综合实战页的内联 `<style>` 中。

---

## 7. 页面脚本约定

1. 每个脚本一个 IIFE，内部 `layui.use([...], function () { ... })`。
2. 事件用 `lay-filter` / `lay-event` 或容器委托；不写内联事件。
3. 动态渲染优先原生 DOM `textContent`；必须返回 HTML 字符串时，所有动态字段经统一 `esc()` 转义。
4. 表单控件动态插入后调用 `form.render(...)`；提交在回调中 `return false` 阻止演示表单真实提交。
5. 异步模拟必须禁用按钮、防止重复触发；页面卸载后不操作 DOM。
6. 可访问性：错误摘要 `role="alert"` 获焦，字段同步 `aria-invalid` / `aria-describedby`；图标按钮有 `aria-label`。
7. 不在页面脚本中写 `localStorage`、Cookie、IndexedDB；刷新恢复演示初始态。

---

## 8. `file://` 运行约束

| 禁止 | 原因 | 替代 |
|---|---|---|
| `fetch` / `XMLHttpRequest` 读本地 JSON | CORS 限制 | 数据放 `data.js` 或页面脚本 |
| `<script type="module">` / `import()` | 模块加载受限 | 普通脚本 + IIFE |
| Service Worker / Web Worker | `file://` 不可用 | 不需要 |
| 绝对路径 `/assets/...` | 双击打开根路径错误 | 相对路径 `assets/...` |
| 外链 CDN | 离线不可用 | 本地 `assets/vendor/` |
| `history.pushState` 假路由 | 无服务器支持 | `#/pageKey` + iframe |

---

## 9. 扩展指南

### 9.1 新增页面

1. 复制任一页面 HTML，保留 `<head>` 资源引用、`.layui-layout-admin` 容器与底部脚本顺序。
2. 修改 `<body data-page="xxx">`，在 `.ad-container` 写页面内容。
3. 在 `config.js` 的 `pages` 增加元信息；需要进菜单时在 `menu` 增加项。
4. 按页面类型从 `docs/08-modules.md` 复制模块；页面脚本放 `assets/js/pages/xxx.js` 并在底部引入。
5. 页面需要 `AdminData` 时才加载 `data.js`；含 `.ad-demo` 时才加载 `docs-kit.js`。
6. 检查菜单高亮、标题、面包屑、收起态快捷入口、移动端无横向滚动、控制台无报错。

### 9.2 换品牌 / 换主题

1. 修改 `config.js` 的 `site`、`workspace`、`user`、`menu`、`footer`。
2. 修改 `admin.css` 顶部 token：主色阶、中性色阶、语义色、圆角、阴影、焦点环。
3. 示例业务数据集中在 `data.js` 与综合实战页内联脚本；删除时同步清理菜单与 `pages` 配置。

### 9.3 接入真实后端

- 保持页面结构与模块范式不变，将 `data.js` 静态数据替换为接口返回后的同结构对象。
- 表格页替换 `table.render` 的 `data`（或改为 `url` + `where`）；表单页替换提交回调内的载荷组装。
- 不提前引入请求层/状态管理/适配器；确有跨页需求时再单独设计。

---

## 10. 质量守卫

- `admin.css` ≤ 90KB；公共 JS `config.js + app.js` ≤ 60KB；单页脚本 ≤ 460 行。
- 无内联事件、无 `style=` 静态写法、无外链运行期资源、无 `localStorage`。
- 所有页面在 `file://` 与静态 HTTP 服务下均可运行；控制台无报错、无横向溢出。
- 收起态快捷入口、路由缓存、加载反馈、移动端抽屉必须有回归测试。
