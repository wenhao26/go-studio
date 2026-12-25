# 02 · 范围边界与硬约束

> 本文档定义模板「做什么、不做什么、哪些必须用 Layui、哪些允许自定义、边界情况怎么处理」。
> 与实现冲突时，以本文档和 [04-architecture.md](04-architecture.md) 为准并同步修订。
> 相关文档：[03-design-system.md](03-design-system.md)、[04-architecture.md](04-architecture.md)、[08-modules.md](08-modules.md)

---

## 1. 做（In Scope）

| 编号 | 范围 |
|---|---|
| IN-01 | 中台壳层：白底侧栏/顶栏（56px）、面包屑、页面状态、通知/用户下拉、冷灰画布内容区、移动端抽屉、页脚签名 |
| IN-02 | 桌面侧栏收起为 68px 图标栏；收起后悬停/聚焦一级菜单，在右侧展开快捷入口面板，可直接进入该组全部子页 |
| IN-03 | 17 个可运行页面：快速开始、布局、基础元素、表单集合、表单实战、查询表格、表格实战、数据中心、数据报表、导航 Tabs、弹层、穿梭框、管理员、权限分配、菜单管理、登录、注册 |
| IN-04 | 主题层：Cobalt Console 浅色主题，三层 CSS token + 通用 `.ad-*` 模块 + Layui 类名精确覆盖，统一落在 `assets/css/admin.css` |
| IN-05 | 壳层基础设施：`config.js` 单一配置源、`app.js` 壳层与路由、隐藏 iframe 会话缓存、悬停/空闲预加载、慢加载进度条 + 骨架屏 |
| IN-06 | 模板使用说明：换品牌、改菜单、新增页面、接入数据、检查清单（README + 04） |
| IN-07 | 响应式：≥1280 完整布局、1024–1279 降列、<1024 侧栏抽屉、<768 单列 + 表格内部横滚 |
| IN-08 | 基础可访问性：键盘可达、可见焦点、`aria-current` / `aria-expanded` / `aria-label`、移动抽屉 ESC 关闭、收起态快捷入口方向键操作 |
| IN-09 | 演示交互：筛选/搜索/分页/批量/页签/弹层/表单联动与校验/模拟状态变更/CSV 导出提示 |
| IN-10 | 模块手册 `docs/08-modules.md`：可复制 HTML + 具体 JS + 数据契约 + 边界 |

## 2. 不做（Out of Scope / Non-Goals）

| 编号 | 不做 | 说明 |
|---|---|---|
| OUT-01 | 后端服务、数据库、SSR、真实接口 | 纯静态模板；演示数据来自 `data.js` 或页面内联数据 |
| OUT-02 | 真实登录/注册/鉴权/权限/会话/退出 | 登录注册页仅表单与校验演示；用户下拉仅提示 |
| OUT-03 | 真实 AI 生成、任务队列、模型调用、计费 | 进度、日志、状态均为演示数据或页面内模拟 |
| OUT-04 | 真实文件上传、CSV/PDF/日志导出落盘 | 上传仅本地预览；导出只生成浏览器内 Blob 或提示，不接后端 |
| OUT-05 | 工作区真实切换、通知中心、消息已读 | 工作区卡与通知按钮只保留视觉与占位提示 |
| OUT-06 | 真正的前端 SPA（React/Vue 等 DOM 级路由）、多标签页 UI、跨刷新状态恢复 | 壳层使用 `#/pageKey` + iframe；已访问页面只在同一文档会话内缓存，刷新即重置 |
| OUT-07 | 自造组件库/封装层/运行时模块加载器/状态管理/事件总线/虚拟 DOM/模板框架 | 模块是「Layui 组件 + `.ad-*` 类 + 08 代码范式」的可复制片段 |
| OUT-08 | 构建工具链（npm、Vite、Webpack、Sass、PostCSS、TypeScript）、Node 运行时依赖 | 无 `package.json`、无 `node_modules` |
| OUT-09 | Tailwind、iconify、lucide 或其他 UI/图标/字体/图表库（ECharts 除外） | 运行时不访问外网；ECharts 仅本地图表页引用 |
| OUT-10 | 深浅主题切换、主题定制器、国际化、RTL | 固定白底浅色 Cobalt Console；中文单语 |
| OUT-11 | 打印样式、PWA、离线 Service Worker、IE 兼容、无 JS 降级 | 需要 JS；`file://` 可用即可 |
| OUT-12 | 跨页面状态持久化（`localStorage` / Cookie / IndexedDB / URL 参数） | 刷新恢复演示初始态 |
| OUT-13 | 将示例业务直接当生产业务（订单、管理员、权限等） | 示例只演示 Layui + 壳层 + 交互范式，业务规则由使用方实现 |
| OUT-14 | 浏览器插件、Electron、微前端、qiankun 等宿主集成 | 需要时由使用方在模板外扩展 |

## 3. 硬约束：必须用 Layui vs 允许自定义

### 3.1 必须使用 Layui 现有组件

| 界面元素 | 必须使用 |
|---|---|
| 壳层骨架 | Layui `layui-layout-admin` + `layui-nav` 树形菜单；抽屉开合与收起态快捷入口允许自写（Layui 无现成能力） |
| 按钮 | `layui-btn` 及 `layui-btn-primary` / `layui-btn-sm` 等既有变体 |
| 表单控件 | `layui-form` + `layui-input` / `layui-textarea` / `layui-select` / radio / checkbox / switch；动态插入后 `form.render` |
| 表单校验 | Layui `lay-verify` + `form.on('submit')` |
| 数据表格/分页/复选 | `table` 模块：本地 `data`、`page`、`type: 'checkbox'`、`templet`、`table.on`、`table.checkStatus` |
| 静态表格 | `layui-table` |
| 标签页/状态页签 | Layui 2.13 `tabs` |
| 弹层/确认/轻提示 | `layer.open` / `layer.confirm` / `layer.msg` / `layer.load` |
| 下拉菜单 | `dropdown` |
| 进度条 | `layui-progress` + `element.render('progress')` |
| 时间线 | `layui-timeline` |
| 面包屑 | `layui-breadcrumb` |
| 图标 | `layui-icon layui-icon-*` 内置图标字体 |
| 卡片/面板 | `layui-card` 或模板 `.ad-*` 卡片容器 |

### 3.2 允许的自定义

1. 壳层布局、侧栏收起态、快捷入口面板、移动抽屉与遮罩。
2. 设计 token：三层 `--ad-*` CSS 自定义属性（primitive → semantic → component）。
3. 软底状态标签 `.ad-tag`、细进度条 `.ad-meter`、KPI/页头/空态/错误摘要等纯展示模块。
4. Tabs / 单选卡片 / 时间线皮肤：行为仍由 Layui 负责，只改样式。
5. 综合实战页的页面专属布局与样式，内联在该页 `<style>`。
6. 文档示例工具 `docs-kit.js`：示例预览/HTML/JS 切换与复制。

### 3.3 明确禁止

- HTML 中静态写 `style="..."`（动态定位/百分比宽度除外）或 `onclick` / `onchange` / `oninput`。
- 自写 toast、modal、遮罩弹窗、下拉选择、分页、Tab 切换逻辑。
- 使用原生 `alert` / `confirm` / `prompt`。
- 用 `innerHTML` 拼接来自输入框或 `contenteditable` 的文本。
- 引入 Babel / ES Module / 打包产物；脚本必须能直接 `file://` 运行。
- 修改 `assets/vendor/layui/`、`assets/vendor/echarts/`。
- 引入外链 CDN、Tailwind、iconify、lucide 等运行期依赖。

## 4. 数据边界

| 规则 | 说明 |
|---|---|
| 单一数据源 | 壳层徽标/圆点读取 `AdminData.counts`；承载数据的页面各自读取 `data.js` 或页内数据；同一演示页内计数必须自洽 |
| 可选数据 | 不需要 `AdminData` 的页面不加载 `data.js`；缺失时 `app.js` 以空计数降级，不报错 |
| 计数派生 | 页签数量、结果数、分页总数、批量条由当前数据计算；不写死互相矛盾的常量 |
| 演示时间 | 数据时间戳固定；只有「按当前时间计算」的 ETA 例外 |
| 页面状态 | 筛选、分页、选择、弹层、表单草稿只存在当前页面会话；刷新复位 |
| 导出 | CSV 通过浏览器 Blob 生成并下载；不接后端、不生成服务端文件 |

## 5. 边界情况与处理约定

| 场景 | 约定 |
|---|---|
| 未知 `data-page` | `app.js` 输出 `console.warn`，页面仍渲染内容；菜单与标题可能缺失 |
| 未知 `#/pageKey` | 忽略该路由，保持当前页面；不抛异常 |
| `config.js` 缺菜单项/页面元信息 | 对应菜单或标题不渲染；不阻断页面主体 |
| 未加载 `data.js` 但配置了 badge/dot | 计数按 0 处理，徽标隐藏 |
| 收起态悬停直接页面（无子项） | 不弹快捷面板；直接点击进入，原生 `title` 提供名称提示 |
| 收起态快捷入口超出视口 | 面板高度受视口限制，列表内部滚动；顶部/底部留 8px |
| 快速连续切换菜单 | 旧路由加载完成后不得覆盖当前页；加载层随当前路由收起 |
| 页面加载超过 120ms | 显示顶部进度条 + 骨架屏；快速完成不闪现加载层 |
| 加载中断 / 回到缓存页 | 立即清除加载层并激活缓存页；迟到的旧 iframe 不抢占 |
| 移动端 | 不使用快捷入口；侧栏走抽屉，ESC/遮罩关闭，打开时锁定页面滚动 |
| 键盘 | 所有菜单/按钮可聚焦；收起态父项 `ArrowRight`/`ArrowDown`/空格打开快捷入口，`Escape` 返回触发项 |
| 长标题/长文本 | 单行省略并保留 `title`；正文自然换行，不撑破布局 |
| 视口 <1024 / <768 | 侧栏抽屉 / 单列；表格在自身容器横滚，不导致整页横滚 |
| 禁用 JS | 不支持（壳层依赖 JS） |
| 浏览器后退/前进 | 通过 `#/pageKey` 切换；直接打开任一 HTML 仍显示完整壳层 |
| 离线 | 无外网请求；`file://` 直接打开可用 |

## 6. 变更控制边界

| 场景 | 是否属于本期 | 处理 |
|---|---|---|
| 新增页面 | 使用者自助 | 按 04 §9.1，复制页面骨架 + 从 08 复制模块 |
| 接入真实接口 | 后续 | 替换 `data.js` 或页面数据源，保持渲染与模块结构 |
| 替换品牌/菜单 | 支持 | 只改 `config.js` 与 `admin.css` token |
| 新增自定义视觉 | 有限支持 | 复用 `.ad-*` 与 token；单页样式只进该页内联 `<style>` |
| 增删 UI 组件 | 需评审 | 优先 Layui 现有组件；不默认引入第三方库 |
| 修改 Layui 官方源码 | 禁止 | 覆盖写在 `admin.css`，限定 `.ad-app` |
| 删除示例页 | 支持 | 同步清理 `config.js` 菜单/pages、页面脚本与数据引用 |
