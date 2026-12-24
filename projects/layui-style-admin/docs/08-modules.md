# 08 · 模块手册（复制即用的 HTML + JS 用法）

> 目的：把中台里最常用的能力固化成**可直接复制**的模块片段 —— 列表、查询、表单、弹层、反馈、详情面板、图表。每个模块给出：演示位置、HTML 结构、**完整可运行的 JS 用法代码**、数据契约、边界与接入真实接口时的替换点。
> 原则：**模块 = Layui 原生组件 + 通用 `.ad-*` 样式类 + 本手册代码范式**，不是运行时组件框架（无工厂、无状态管理、无事件总线）。复制后只需改 `lay-filter` / 容器 `id` / 数据字段，样式来自 `assets/css/admin.css`，不用再写一套自定义样式。
> 样式与 token 见 [03-design-system.md](03-design-system.md)；逐页交互细节见 [05-page-spec.md](05-page-spec.md)；示例页即这些片段的真实落地，验收时检查两者一致。

## 模块总表

| 模块 | 能力 | 演示页 | 依赖的 Layui 模块 |
|---|---|---|---|
| M-01 | 应用壳层（侧栏/顶栏/抽屉/菜单高亮/徽标） | 全部页面 | `element`、`dropdown`（封装在 `app.js`） |
| M-02 | 页头、KPI 卡、状态标签、进度展示 | `home` / `tasks` / `reports` | `element`（进度条） |
| M-03 | 筛选查询（关键词 + 下拉 + 重置 + 状态 Tabs 同步） | `tasks` | `form`、`tabs` |
| M-04 | 数据表格（分页、复选、批量栏、行操作、空态） | `tasks` | `table`、`layer` |
| M-05 | 表单（布局、校验、错误摘要、实时摘要联动、提交） | `create-task` | `form`、`layer` |
| M-06 | 弹层与反馈（msg / confirm / open / 异步按钮 / 防重复） | `create-task` / `outline` / `task-detail` / `tasks` | `layer` |
| M-07 | 详情面板（Tabs、键值列表、时间线筛选、可编辑预览） | `task-detail` / `outline` | `tabs`、`layer` |
| M-08 | 报表图表（ECharts 初始化、周期切换、resize、缺失降级） | `reports` | `tabs` + 本地 ECharts（07-1） |

## 复制指引（每个模块通用）

1. 新页面按 [04-architecture.md](04-architecture.md) 的骨架创建，底部依次引 `layui.js → config.js → data.js → app.js → pages/你的页面.js`。
2. 从对应模块复制 HTML 片段到 `.ad-container` 内，保持 Layui 类名与 `.ad-*` 通用类；把 `lay-filter`、容器 `id`、`lay-event` 改成页面唯一值。
3. 复制 JS 片段进页面 `layui.use([...], function () { ... })`，只按数据契约替换数据来源（示例用 `AdminData`）；**不要**修改 `layui.css` 或新增内联样式。

```js
// 页面脚本统一骨架：IIFE + layui.use，按需声明模块
(function () {
  layui.use(['form', 'table', 'layer', 'element', 'tabs'], function () {
    var $ = layui.$, form = layui.form, table = layui.table, layer = layui.layer,
        element = layui.element, tabs = layui.tabs;
    var data = window.AdminData;

    // 下面各模块代码放在这里
  });
})();
```

```js
// 动态文本统一转义后再进 templet / 模板字符串；禁止拼接输入框或 contenteditable 内容
function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
```

---

## M-01 · 应用壳层（App Shell）

**用途**：所有页面共享的白底侧栏 + 顶栏 + 抽屉 + 面包屑 + 菜单高亮 + 徽标。壳层由 `app.js` 按 `config.js` 渲染，**业务页面不复制侧栏/顶栏 HTML**。

### HTML（每个页面唯一需要写的骨架）

```html
<body class="ad-app" data-page="tasks">
  <div class="layui-layout layui-layout-admin">
    <!-- app.js 在此区域注入 .layui-header / .layui-side / .ad-side-mask -->
    <div class="layui-body">
      <main class="ad-main">
        <div class="ad-container">
          <!-- 页面内容：M-02 页头 + 各模块 -->
        </div>
      </main>
    </div>
  </div>
  <script src="assets/vendor/layui/layui.js"></script>
  <script src="assets/js/config.js"></script>
  <script src="assets/js/data.js"></script>
  <script src="assets/js/app.js"></script>
  <script src="assets/js/pages/tasks.js"></script>
</body>
```

### JS 用法

- 不需要写壳层代码：`app.js` 读取 `document.body.dataset.page`，从 `AdminConfig.pages[pageKey]` 取标题/面包屑/状态文案，并渲染菜单、徽标（数量取 `AdminData.counts`）。
- 新增页面/菜单：改 `config.js`，不改 `app.js`（步骤见 04 §9.1）。
- 页面内更新菜单徽标（仅大纲审阅页整本通过后调用一次）：

```js
AdminApp.updateNavBadge('outline', {
  count: Math.max(0, AdminData.counts.pendingOutline - 1),
  suffix: ' 待审'
});
```

### 配置契约（`config.js`）

```js
window.AdminConfig = {
  site: { name: '墨衡 AI', subtitle: '中台模板', logoIcon: 'layui-icon-app', titleSuffix: '墨衡 AI 小说创作中台' },
  workspace: { mark: '星', name: '星野文学 · 运营中心', plan: '企业版 / 内容运营组' },
  menu: [
    { group: '总览', items: [
      { key: 'home', title: '运营工作台', href: 'home.html' }
    ] },
    { group: '创作任务', items: [
      { key: 'create-task', title: '创建创作任务', href: 'create-task.html' },
      { key: 'task-detail', title: '运行中任务', href: 'task-detail.html', dotKey: 'generating' },
      { key: 'tasks', title: '任务管理', href: 'tasks.html' }
    ] },
    { group: '内容与质量', items: [
      { key: 'outline', title: '大纲审阅', href: 'outline.html', badgeKey: 'pendingOutline', badgeTone: 'warning' },
      { key: 'reports', title: '创作报表', href: 'reports.html' }
    ] }
  ],
  // pages / user / quota / notice / userMenu / footer 字段见 04 §4.1
};
```

**边界**：侧栏 `<1024px` 抽屉由 `app.js` 控制（遮罩/ESC/焦点返回）；当前菜单只高亮一项且带 `aria-current="page"`；徽标数量不写死在 `config.js`。

---

## M-02 · 页头、KPI 卡与状态展示

**用途**：所有页面的 `.ad-page-head`，工作台/任务页/报表页的 KPI 卡，以及 `.ad-tag` / `.ad-meter` / `layui-progress` 等展示元件。此模块以静态 HTML + 少量填充为主，无复杂交互。

### HTML

```html
<!-- 页头：左标题组 + 右操作区 -->
<header class="ad-page-head">
  <div>
    <h1>任务管理</h1>
    <p class="ad-page-desc">管理全部创作任务的生成、审阅与交付状态，共 <span data-count="tasks">0</span> 个任务。</p>
  </div>
  <div class="ad-page-actions">
    <button type="button" class="layui-btn layui-btn-primary" id="exportTasks">
      <i class="layui-icon layui-icon-download-circle" aria-hidden="true"></i> 导出列表
    </button>
    <a class="layui-btn" href="create-task.html">
      <i class="layui-icon layui-icon-addition" aria-hidden="true"></i> 创建任务
    </a>
  </div>
</header>

<!-- KPI 卡组：桌面 4 列 / <992px 2 列 / <576px 1 列（样式由 .ad-kpi-grid 负责） -->
<section class="ad-kpi-grid" aria-label="关键指标">
  <article class="ad-kpi">
    <div class="ad-kpi-top">
      <span class="ad-kpi-label">正在生成</span>
      <span class="ad-kpi-icon"><i class="layui-icon layui-icon-chart-screen" aria-hidden="true"></i></span>
    </div>
    <div class="ad-kpi-value"><span data-kpi="generating">0</span><span class="ad-kpi-unit">个任务</span></div>
  </article>
  <!-- 其余 3 张同结构 -->
</section>

<!-- 状态标签（软底，仅展示；可选圆点/图标） -->
<span class="ad-tag ad-tag-primary"><i class="ad-dot ad-dot-pulse"></i>生成中</span>
<span class="ad-tag ad-tag-success"><i class="layui-icon layui-icon-ok" aria-hidden="true"></i>已完成</span>

<!-- Layui 进度条（卡片/页级） -->
<div class="layui-progress layui-progress-big" lay-showpercent="true" lay-percent="0%">
  <div class="layui-progress-bar" id="qualityBar"></div>
</div>

<!-- 表格行内细进度条（纯展示，静态结构；初始宽度 0 由 CSS 默认，JS 用 .css('width', pct + '%') 设置） -->
<div class="ad-meter" aria-hidden="true"><span class="ad-meter-fill ad-meter-primary"></span></div>
```

### JS 用法

```js
// 文本填充用 textContent（不拼 HTML）
$('[data-count="tasks"]').text(data.tasks.length);
$('[data-kpi="generating"]').text(data.counts.generating);

// Layui 进度条：必须用 element.render('progress') 初始化/刷新
$('#qualityBar').parent().attr('lay-percent', data.summary.quality.score + '%');
element.render('progress');

// 行内细进度条宽度（数据来源字段：percent；值先夹取到 0–100）
var pct = Math.max(0, Math.min(100, Number(task.percent) || 0));
$meter.find('.ad-meter-fill').css('width', pct + '%');
```

**数据契约**：`tasks.length`、`counts`（由 `tasks` 状态派生）、`summary.quality.score`、各任务 `percent`。

**边界与要点**：
- 页头主操作 ≤ 2 个；按钮内图标 `aria-hidden="true"`；跳转用真实 `<a href>`。
- 状态标签文字必须与颜色同时存在，不能只靠颜色区分；圆点脉冲受 `prefers-reduced-motion` 控制。
- 进度条百分比只在 0–100 之间，缺失/非法值按 0 显示。

---

## M-03 · 筛选查询（Filter Bar + 状态 Tabs）

**用途**：列表页顶部的状态页签 + 关键词搜索 + 多个下拉筛选 + 重置 + 结果计数；与 M-04 联动。状态页签用 Layui `tabs` 组件，下拉用 Layui `form` 的 select。

### HTML

```html
<!-- 状态页签容器（由 tabs 模块渲染，只当筛选器用，不展示面板） -->
<div id="taskStatusTabs" class="ad-tabs-filter"></div>

<!-- 筛选表单（不使用内联事件；下拉选项由 JS 按数据去重填充） -->
<form class="layui-form ad-filters" lay-filter="taskFilter" autocomplete="off" aria-label="筛选任务">
  <div class="ad-search-field">
    <i class="layui-icon layui-icon-search" aria-hidden="true"></i>
    <input type="text" id="taskKeyword" class="layui-input" placeholder="搜索作品名、作者或任务编号" aria-label="搜索任务">
  </div>
  <div class="ad-filter-item">
    <select id="taskGenre" lay-filter="taskGenre" aria-label="按题材筛选">
      <option value="">全部题材</option>
    </select>
  </div>
  <div class="ad-filter-item">
    <select id="taskAuthor" lay-filter="taskAuthor" aria-label="按作者筛选">
      <option value="">全部作者</option>
    </select>
  </div>
  <div class="ad-filter-item">
    <select id="taskStatus" lay-filter="taskStatus" aria-label="按状态筛选">
      <option value="">全部状态</option>
      <option value="generating">生成中</option>
      <option value="pendingOutline">待审大纲</option>
      <option value="completed">已完成</option>
      <option value="paused">已暂停</option>
      <option value="error">异常</option>
    </select>
  </div>
  <button type="button" class="layui-btn layui-btn-primary" id="taskReset">
    <i class="layui-icon layui-icon-refresh" aria-hidden="true"></i> 重置
  </button>
  <span class="ad-filter-result">筛选结果 <strong id="taskResultCount">0</strong> 条</span>
</form>
```

### JS 用法

```js
var state = { keyword: '', genre: '', author: '', status: '' };

// 1. 按数据去重填充下拉选项（data.js 的 tasks）
function fillSelect(id, values) {
  var $sel = $('#' + id);
  values.forEach(function (v) {
    $sel.append($('<option>').attr('value', v).text(v));
  });
}
function uniqueValues(list, key) {
  return list.map(function (item) { return item[key]; }).filter(function (v, i, arr) { return v && arr.indexOf(v) === i; });
}
fillSelect('taskGenre', uniqueValues(data.tasks, 'genre'));
fillSelect('taskAuthor', uniqueValues(data.tasks, 'author'));
form.render('select'); // 动态插入 select 后必须重新渲染

// 2. 状态页签：数量全部由 tasks 派生
var STATUS_LIST = [
  { value: '', title: '全部', field: null },
  { value: 'generating', title: '生成中', field: 'generating' },
  { value: 'pendingOutline', title: '待审大纲', field: 'pendingOutline' },
  { value: 'completed', title: '已完成', field: 'completed' },
  { value: 'paused', title: '已暂停', field: 'paused' },
  { value: 'error', title: '异常', field: 'error' }
];
tabs.render({
  elem: '#taskStatusTabs',
  id: 'taskStatusTabs',
  className: 'ad-tabs-underline',
  header: STATUS_LIST.map(function (s) {
    var count = s.field ? data.tasks.filter(function (t) { return t.status === s.field; }).length : data.tasks.length;
    return { title: s.title + ' ' + count };
  }),
  body: STATUS_LIST.map(function () { return { content: '' }; })
});

// 3. 查询条件（列表查询核心：按状态/题材/作者/关键词过滤）
function queryTasks() {
  var kw = String(state.keyword || '').trim().toLowerCase();
  return data.tasks.filter(function (t) {
    if (state.status && t.status !== state.status) return false;
    if (state.genre && t.genre !== state.genre) return false;
    if (state.author && t.author !== state.author) return false;
    if (kw && (t.title + ' ' + t.author + ' ' + t.id).toLowerCase().indexOf(kw) < 0) return false;
    return true;
  });
}

// 4. 筛选事件：统一入口 reloadTable 来自 M-04（回到第 1 页）
function applyFilters(resetPage) {
  if (resetPage !== false) {
    // reloadTable(1) 由 M-04 提供
    reloadTable(1);
  }
}
$('#taskKeyword').on('input', function () {
  state.keyword = this.value;
  applyFilters(true);
});
form.on('select(taskGenre)', function (d) { state.genre = d.value; applyFilters(true); });
form.on('select(taskAuthor)', function (d) { state.author = d.value; applyFilters(true); });
form.on('select(taskStatus)', function (d) {
  state.status = d.value;
  syncTabsToStatus(d.value);
  applyFilters(true);
});

// 状态下拉 → 页签高亮同步
function syncTabsToStatus(status) {
  for (var i = 0; i < STATUS_LIST.length; i++) {
    if (STATUS_LIST[i].value === status) {
      tabs.change('taskStatusTabs', i);
      break;
    }
  }
}

// 页签切换 → 同步状态下拉 + 筛选
tabs.on('afterChange(taskStatusTabs)', function (info) {
  var next = STATUS_LIST[info.index];
  if (!next || next.value === state.status) return;
  state.status = next.value;
  $('#taskStatus').val(state.status);
  form.render('select');
  applyFilters(true);
});

// 重置
$('#taskReset').on('click', function () {
  state = { keyword: '', genre: '', author: '', status: '' };
  $('#taskKeyword').val('');
  $('#taskGenre, #taskAuthor, #taskStatus').val('');
  form.render('select');
  tabs.change('taskStatusTabs', 0);
  reloadTable(1);
  layer.msg('筛选条件已重置');
});
```

**数据契约**：`tasks[]`（`title`、`author`、`id`、`genre`、`status`）。状态值固定为 `generating | pendingOutline | completed | paused | error`。

**边界与要点**：
- 关键词只含空白时视作空（`trim()`）；大小写不敏感；无结果由 M-04 表格空态展示，不清空已选条件。
- 页签与状态下拉必须双向同步，防止重复触发（同值直接 `return`）。
- 本地筛选即时生效不加 loading 动画；以后接后端时把 `queryTasks` 内的数组过滤替换为接口请求即可，事件绑定与模板不变。

---

## M-04 · 数据表格（Data Table：加载 / 分页 / 查询 / 复选批量 / 行操作 / 空态）

**用途**：中台列表页的标准写法。Layui `table` 模块负责渲染、分页、复选与事件；本模块与 M-03 配合完成查询重载。

### HTML

```html
<section class="ad-card ad-table-card">
  <!-- 批量操作栏：选中数 > 0 才显示（hidden 属性由 JS 切换） -->
  <div class="ad-bulk-bar" id="bulkBar" hidden>
    <span>已选中 <strong id="bulkCount">0</strong> 个任务</span>
    <div class="ad-bulk-actions">
      <button type="button" class="layui-btn layui-btn-primary layui-btn-sm" id="bulkPause">批量暂停</button>
      <button type="button" class="layui-btn layui-btn-primary layui-btn-sm" id="bulkExport">导出所选</button>
      <button type="button" class="ad-link" id="bulkClear">取消选择</button>
    </div>
  </div>

  <div class="ad-table-scroll">
    <table id="taskTable" lay-filter="taskTable"></table>
  </div>

  <p class="ad-table-foot" id="taskRangeText"></p>
</section>
```

### JS 用法

```js
var lastCount = 0;

// 1. 渲染表格（本地 data；分页用 Layui 内置分页）
function renderTable(rows, curr) {
  table.render({
    elem: '#taskTable',
    id: 'taskTable',
    data: rows,
    page: { curr: curr || 1, limit: 10, limits: [10] },
    text: { none: '没有匹配的创作任务' },
    cols: [[
      { type: 'checkbox', fixed: 'left', width: 44 },
      {
        field: 'title', title: '作品信息', minWidth: 250, templet: function (d) {
          return '<div class="ad-table-title">' +
            '<span class="ad-mark ad-mark-sm ad-mark-' + esc(d.markTone || 'primary') + '">' + esc(d.mark || '') + '</span>' +
            '<div><a class="ad-link ad-link-strong" href="' + esc(d.href || 'task-detail.html') + '">《' + esc(d.title) + '》</a>' +
            '<div class="ad-mono">' + esc(d.id) + '</div></div></div>';
        }
      },
      {
        field: 'genre', title: '题材 / 作者', minWidth: 120, templet: function (d) {
          return '<div class="ad-cell-main">' + esc(d.genre) + '</div><div class="ad-cell-sub">' + esc(d.author) + '</div>';
        }
      },
      {
        field: 'percent', title: '生成进度', minWidth: 210, templet: function (d) {
          var pct = Math.max(0, Math.min(100, Number(d.percent) || 0));
          return '<div class="ad-progress-cell">' +
            '<div class="ad-progress-meta"><span>' + esc(d.chaptersDone) + ' / ' + esc(d.chaptersTotal) + ' 章</span><span>' + esc(d.percentLabel || (pct + '%')) + '</span></div>' +
            '<div class="ad-meter" aria-hidden="true"><span class="ad-meter-fill ad-meter-' + esc(d.progressTone || 'primary') + '" style="width:' + pct + '%"></span></div>' +
            '<div class="ad-cell-sub">' + esc(d.progressNote || '') + '</div></div>';
        }
      },
      {
        field: 'qualityScore', title: '质量分', minWidth: 110, templet: function (d) {
          return '<div class="ad-cell-main ad-num">' + esc(d.qualityScore) + '</div><div class="ad-cell-sub ad-tone-' + esc(d.qualityTone || 'neutral') + '">' + esc(d.qualityNote || '') + '</div>';
        }
      },
      { field: 'status', title: '状态', minWidth: 110, templet: function (d) { return statusTag(d.status); } },
      {
        field: 'updatedAt', title: '最近更新', minWidth: 140, templet: function (d) {
          return '<div class="ad-cell-main ad-num">' + esc(d.updatedAt) + '</div><div class="ad-cell-sub ad-tone-' + esc(d.updatedTone || 'neutral') + '">' + esc(d.updatedNote || '') + '</div>';
        }
      },
      { title: '操作', fixed: 'right', width: 150, align: 'right', templet: function (d) { return rowActions(d); } }
    ]],
    done: function (res, curr, count) {
      lastCount = count;
      $('#taskResultCount').text(count);
      updateRangeText(res.data.length, curr, count);
      syncBulkBar(); // 翻页/重载后同一页签内选择清空，批量栏同步隐藏
    }
  });
}

// 2. 软底状态标签（按状态固定文案与语义色）
function statusTag(status) {
  var map = {
    generating: { cls: 'primary', text: '生成中', dot: '<i class="ad-dot ad-dot-pulse"></i>' },
    pendingOutline: { cls: 'warning', text: '待审大纲', dot: '<i class="ad-dot"></i>' },
    completed: { cls: 'success', text: '已完成', dot: '<i class="layui-icon layui-icon-ok" aria-hidden="true"></i>' },
    paused: { cls: 'neutral', text: '已暂停', dot: '<i class="layui-icon layui-icon-pause" aria-hidden="true"></i>' },
    error: { cls: 'danger', text: '异常', dot: '<i class="ad-dot"></i>' }
  };
  var s = map[status] || map.neutral || map.paused;
  if (!map[status]) s = { cls: 'neutral', text: status || '—', dot: '' };
  return '<span class="ad-tag ad-tag-' + s.cls + '">' + s.dot + esc(s.text) + '</span>';
}

// 3. 行操作：按状态固定 2 个；跳转用 <a href>，演示操作只给 layer.msg
function rowActions(d) {
  var act = {
    generating: [{ e: 'detail', t: '详情', href: d.href || 'task-detail.html' }, { e: 'pause', t: '暂停' }],
    pendingOutline: [{ e: 'review', t: '审阅大纲', href: 'outline.html' }, { e: 'notify', t: '提醒' }],
    completed: [{ e: 'export', t: '导出' }, { e: 'recheck', t: '复核' }],
    paused: [{ e: 'review', t: '审阅', href: 'outline.html' }, { e: 'resume', t: '继续' }],
    error: [{ e: 'retry', t: '重试' }, { e: 'help', t: '求助' }]
  }[d.status] || [];
  return act.map(function (a) {
    return a.href
      ? '<a class="ad-link" href="' + esc(a.href) + '">' + esc(a.t) + '</a>'
      : '<button type="button" class="ad-link" lay-event="' + esc(a.e) + '">' + esc(a.t) + '</button>';
  }).join('<span class="ad-op-sep" aria-hidden="true"></span>');
}

// 4. 行操作事件
table.on('tool(taskTable)', function (obj) {
  var d = obj.data;
  if (obj.event === 'pause') return layer.msg('已暂停《' + d.title + '》的生成');
  if (obj.event === 'notify') return layer.msg('已提醒作者' + d.author + '确认大纲');
  if (obj.event === 'export') return layer.msg('《' + d.title + '》终稿已导出');
  if (obj.event === 'recheck') return layer.msg('已打开《' + d.title + '》的质检记录');
  if (obj.event === 'resume') return layer.msg('已恢复《' + d.title + '》的生成队列');
  if (obj.event === 'retry') return layer.msg(d.retryMessage || ('已重试《' + d.title + '》的生成'));
  if (obj.event === 'help') return layer.msg('已转交技术同学排查问题');
});

// 5. 复选与批量操作
table.on('checkbox(taskTable)', function () { syncBulkBar(); });

function syncBulkBar() {
  var checked = table.checkStatus('taskTable').data;
  var n = checked.length;
  $('#bulkBar').prop('hidden', n === 0);
  $('#bulkCount').text(n);
}
$('#bulkPause').on('click', function () {
  var n = table.checkStatus('taskTable').data.length;
  if (!n) return;
  layer.msg('已批量暂停 ' + n + ' 个任务，进度已保留');
  reloadTable(currentPage());
});
$('#bulkExport').on('click', function () {
  var n = table.checkStatus('taskTable').data.length;
  if (!n) return;
  layer.msg('已导出所选 ' + n + ' 个任务的数据');
  reloadTable(currentPage());
});
$('#bulkClear').on('click', function () {
  reloadTable(currentPage()); // 重载当前页清空勾选并隐藏批量栏
});

// 6. 查询重载（M-03 调用）：只替换 data 与分页
var currentPageNo = 1;
function currentPage() { return currentPageNo; }
function reloadTable(curr) {
  currentPageNo = curr || 1;
  table.reload('taskTable', {
    data: queryTasks(),
    page: { curr: currentPageNo, limit: 10 }
  });
}

// 7. 页脚区间文案
function updateRangeText(shown, curr, total) {
  if (!total) { $('#taskRangeText').text('共 0 条任务'); return; }
  var from = (curr - 1) * 10 + 1;
  var to = Math.min(curr * 10, total);
  $('#taskRangeText').text('显示第 ' + from + '—' + to + ' 条，共 ' + total + ' 条任务');
}

// 首次渲染（必须用 renderTable 初始化实例；reloadTable 只在实例已存在后调用）
renderTable(queryTasks(), 1); // 需要先有 M-03 的 queryTasks()
```

**分页切换注意**：Layui table 内置分页翻页时默认在已有 `data` 中自动切页（不重新请求），无需额外监听；`done` 回调会在翻页时重新执行以更新区间文案和批量栏。若后续改接远程接口，删除 `data` 改用 `url` + `where: queryTasksParams()`，`done` 与事件代码不变。

**数据契约**：`tasks[]` 字段见 04 §4.2（`id/title/mark/markTone/genre/author/chaptersDone/chaptersTotal/percent/percentLabel/progressTone/progressNote/qualityScore/qualityNote/qualityTone/status/updatedAt/updatedNote/updatedTone/href?/retryMessage?`）。

**边界与要点**：
- 筛选无结果：`text.none` 展示「没有匹配的创作任务」，计数 0，批量栏隐藏，筛选条件保留。
- 每页 10 条、`limits: [10]` 不提供改页大小；12 条演示数据刚好 2 页可验证分页。
- 表格在 `.ad-table-scroll` 内横向滚动，不撑破整页；所有动态字段经 `esc()` 转义。
- 行操作不改数据、不刷新表格（演示态）；跳转操作真实跳转。

---

## M-05 · 表单（布局 / 校验 / 错误摘要 / 实时摘要 / 提交）

**用途**：配置类、创建类、设置类表单。使用 Layui `form` 控件（输入、下拉、radio 卡片、开关、文本域），校验在 `form.on('submit')` 中完成：**失败显示顶部错误摘要（获焦）+ 字段内联错误，摘要项点击定位对应字段**；通过后调用成功弹层（M-06）。

### HTML

```html
<form class="layui-form ad-form" lay-filter="createTaskForm" id="createTaskForm" autocomplete="off" novalidate>
  <!-- 顶部错误摘要：失败时由 JS 填充并显示，role=alert 让读屏感知 -->
  <div class="ad-form-errors" id="formErrors" role="alert" tabindex="-1" hidden></div>

  <section class="ad-card ad-form-card">
    <header class="ad-card-head">
      <div><span class="ad-step-no">01</span><h2 class="ad-card-title">基础信息</h2></div>
    </header>

    <div class="ad-form-grid">
      <div class="ad-field" data-field="title">
        <label class="ad-field-label" for="bookTitle">作品名称 <span class="ad-required" aria-hidden="true">*</span></label>
        <input type="text" id="bookTitle" name="title" class="layui-input" value="灯影照夜行" placeholder="请输入作品名称">
        <p class="ad-field-error" id="err-title" hidden></p>
      </div>

      <div class="ad-field" data-field="author">
        <label class="ad-field-label" for="authorSelect">签约作者 <span class="ad-required" aria-hidden="true">*</span></label>
        <select id="authorSelect" name="author" lay-filter="authorSelect">
          <option value="">请选择作者</option>
        </select>
        <p class="ad-field-error" id="err-author" hidden></p>
      </div>

      <div class="ad-field ad-field-full" data-field="genre">
        <span class="ad-field-label" id="genreLabel">作品题材 <span class="ad-required" aria-hidden="true">*</span></span>
        <div class="ad-choice-group" role="radiogroup" aria-labelledby="genreLabel">
          <label class="ad-choice"><input type="radio" name="genre" value="都市悬疑" lay-filter="genre" checked><span>都市悬疑</span></label>
          <label class="ad-choice"><input type="radio" name="genre" value="古言权谋" lay-filter="genre"><span>古言权谋</span></label>
        </div>
      </div>

      <div class="ad-field ad-field-full" data-field="synopsis">
        <label class="ad-field-label" for="synopsis">一句话梗概 <span class="ad-required" aria-hidden="true">*</span></label>
        <textarea id="synopsis" name="synopsis" class="layui-textarea" maxlength="120" rows="4" placeholder="用一句话说明故事核心冲突"></textarea>
        <p class="ad-field-hint"><span id="synopsisCount">0</span> / 120 字</p>
        <p class="ad-field-error" id="err-synopsis" hidden></p>
      </div>

      <div class="ad-field" data-field="chapters">
        <label class="ad-field-label" for="chapters">总章节数</label>
        <input type="number" id="chapters" name="chapters" class="layui-input" min="10" max="120" value="60" inputmode="numeric">
      </div>

      <div class="ad-field" data-field="avgWords">
        <label class="ad-field-label" for="avgWords">单章目标字数</label>
        <select id="avgWords" name="avgWords" lay-filter="avgWords">
          <option value="2000">2000 · 快节奏</option>
          <option value="2300" selected>2300 · 标准</option>
          <option value="2800">2800 · 长章节</option>
          <option value="3200">3200 · 深度展开</option>
        </select>
      </div>

      <div class="ad-field ad-field-full" data-field="autoFix">
        <div class="ad-switch-row">
          <div>
            <label class="ad-field-label" for="autoFix">章节质检与自动修订</label>
            <p class="ad-field-hint">质量分低于阈值时自动重新生成，连续失败转人工处理。</p>
          </div>
          <input type="checkbox" id="autoFix" name="autoFix" lay-skin="switch" lay-text="ON|OFF" checked>
        </div>
      </div>
    </div>
  </section>

  <div class="ad-form-actions">
    <button type="button" class="layui-btn" lay-submit lay-filter="createTaskSubmit">创建并开始生成</button>
  </div>
</form>
```

### JS 用法

```js
// 1. 填充下拉选项（来源：data.createTask.authors），动态内容必须重新 form.render
var authors = data.createTask.authors || [];
authors.forEach(function (a) {
  $('#authorSelect').append($('<option>').attr('value', a.value).text(a.name + ' · ' + a.desc));
});
if (authors.length) $('#authorSelect').val(authors[0].value); // 默认选中首位作者
form.render('select');

// 2. 表单状态与实时摘要
var formState = { title: '灯影照夜行', author: $('#authorSelect').val() || '', genre: '都市悬疑', avgWords: 2300, chapters: 60 };

function clampChapters(raw) {
  var n = parseInt(raw, 10);
  if (isNaN(n)) return 60;
  return Math.max(10, Math.min(120, n));
}

function updateSummary() {
  var chapters = clampChapters($('#chapters').val());
  var avgWords = parseInt($('#avgWords').val(), 10) || 2300;
  var cleanTitle = String($('#bookTitle').val() || '').trim().replace(/[《》]/g, '') || '未命名作品';
  var totalWords = chapters * avgWords;
  var minutes = Math.round(chapters * 2.25);
  var cost = chapters * 1.44;
  var h = Math.floor(minutes / 60), m = minutes % 60;
  $('#sumTitle').text('《' + cleanTitle + '》');
  $('#sumMeta').text(formState.genre + ' · ' + chapters + ' 章 · ' + (totalWords / 10000).toFixed(1) + ' 万字');
  $('#sumDuration').text(h > 0 ? h + ' 小时 ' + m + ' 分' : m + ' 分钟');
  $('#sumCost').text('¥ ' + cost.toFixed(2));
  var ratio = (cost / data.createTask.monthBudget * 100).toFixed(1);
  $('#quotaHint').text('本任务预计占用本月算力额度的 ' + ratio + '%。');
}

// 3. 输入 / 选择 / 开关 联动（全部走 Layui 事件，无内联事件）
$('#bookTitle').on('input', function () { formState.title = this.value; clearFieldError('title'); updateSummary(); });
$('#chapters').on('input', function () { updateSummary(); }).on('blur', function () {
  var n = clampChapters(this.value);
  this.value = n;
  formState.chapters = n;
  updateSummary();
});
form.on('select(authorSelect)', function (d) { formState.author = d.value; clearFieldError('author'); updateSummary(); });
form.on('select(avgWords)', function (d) { formState.avgWords = Number(d.value); updateSummary(); });
form.on('radio(genre)', function (d) { formState.genre = d.value; updateSummary(); });
form.on('switch(autoFix)', function (d) { formState.autoFix = d.elem.checked; });

// 文本域计数
function updateSynopsisCount() {
  $('#synopsisCount').text(String($('#synopsis').val() || '').length);
}
$('#synopsis').on('input', function () {
  updateSynopsisCount();
  clearFieldError('synopsis');
});
updateSynopsisCount();
updateSummary();

// 4. 校验规则（单一来源：字段名 → 控件选择器 / 中文标签 / 校验函数，返回 '' 表示通过）
var FIELD_CONTROL = { title: '#bookTitle', author: '#authorSelect', synopsis: '#synopsis' };
var FIELD_LABEL = { title: '作品名称', author: '签约作者', synopsis: '一句话梗概' };
var RULES = {
  title: function (v) { return String(v || '').trim() ? '' : '请输入作品名称'; },
  author: function (v) { return String(v || '').trim() ? '' : '请选择签约作者'; },
  synopsis: function (v) { return String(v || '').trim() ? '' : '请输入一句话梗概'; }
};

function focusField(name) {
  var $control = $(FIELD_CONTROL[name]);
  if ($control.is('select')) {
    $('[data-field="' + name + '"] .layui-form-select input').trigger('focus');
  } else {
    $control.trigger('focus');
  }
}

function clearFieldError(name) {
  var $field = $('[data-field="' + name + '"]');
  $field.removeClass('is-error').find('.ad-field-error').prop('hidden', true).text('');
  $(FIELD_CONTROL[name]).removeAttr('aria-invalid').removeAttr('aria-describedby');
}

function showErrors(errors) {
  var $box = $('#formErrors').empty().prop('hidden', errors.length === 0);
  if (!errors.length) return;
  $box.append($('<p class="ad-form-errors-title">').text('请修正以下 ' + errors.length + ' 项后再提交：'));
  var $list = $('<ul>');
  errors.forEach(function (err) {
    clearFieldError(err.name);
    var $field = $('[data-field="' + err.name + '"]');
    $field.addClass('is-error');
    var $err = $field.find('.ad-field-error').text(err.msg).prop('hidden', false).attr('id', 'err-' + err.name);
    $(FIELD_CONTROL[err.name]).attr('aria-invalid', 'true').attr('aria-describedby', $err.attr('id'));
    $list.append($('<li>').append($('<a>').attr('href', '#' + err.name).text(FIELD_LABEL[err.name] + '：' + err.msg)));
  });
  $box.append($list);
  $box[0].focus(); // 错误摘要获焦，键盘/读屏可定位
}

function validateForm() {
  var errors = [];
  Object.keys(RULES).forEach(function (name) {
    var msg = RULES[name]($(FIELD_CONTROL[name]).val());
    if (msg) errors.push({ name: name, msg: msg });
  });
  showErrors(errors);
  if (errors.length) return false;
  return true;
}

// 摘要里的错误链接点击定位到字段
$('#formErrors').on('click', 'a', function (e) {
  e.preventDefault();
  focusField($(this).attr('href').slice(1));
});

// 5. 提交：阻止真实提交，校验通过后组装数据并打开成功弹层（M-06）
var submitting = false;
form.on('submit(createTaskSubmit)', function () {
  if (submitting) return false;
  if (!validateForm()) return false;
  submitting = true;
  var payload = {
    title: String($('#bookTitle').val()).trim().replace(/[《》]/g, '') || '未命名作品',
    author: formState.author,
    genre: formState.genre,
    chapters: clampChapters($('#chapters').val()),
    avgWords: parseInt($('#avgWords').val(), 10) || 2300,
    synopsis: String($('#synopsis').val()).trim(),
    autoFix: $('#autoFix').prop('checked')
  };
  var minutes = Math.round(payload.chapters * 2.25);
  openCreatedDialog({
    no: data.createTask.nextTaskNo,
    title: '《' + payload.title + '》',
    eta: formatEta(new Date(Date.now() + minutes * 60000))
  });
  submitting = false;
  return false; // 阻止表单默认提交/刷新
});

// 预计完成：同日「今日 HH:mm」，跨日「明日 HH:mm」
function formatEta(date) {
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var now = new Date();
  var sameDay = date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
  return (sameDay ? '今日 ' : '明日 ') + pad(date.getHours()) + ':' + pad(date.getMinutes());
}
```

> 简单单字段表单可直接用 Layui `lay-verify="required"` + `form.on('submit')`；需要错误摘要与内联错误的表单按上面范式写 `validateForm()`，两者都走 Layui 的 `form.on('submit')`。

**数据契约**：`data.createTask`（`authors`、`monthBudget`、`nextTaskNo`、初始值、选项）；`openCreatedDialog` 来自 M-06。

**边界与要点**：
- 作品名去重 `《》`；为空时摘要显示《未命名作品》，提交时被拦截。
- 章节数失焦夹取 10–120 整数，非法/空回落 60；摘要与成功弹层使用同一 `chapters`。
- 提交按钮防重复：`submitting` 标志 + `form.on('submit')` 返回 `false`。
- 不在任何地方拼接输入内容到 HTML；回调里 `$('#formErrors')` 使用 DOM/jQuery `.text()` 构建。
- 客户端校验不是安全边界；接真实后端时必须服务端再校验（不在本期范围）。

---

## M-06 · 弹层与反馈（msg / confirm / open / 异步按钮）

**用途**：全站所有提示、确认、成功弹层与异步操作反馈。统一用 Layui `layer` 模块，**不写自定义 toast / 遮罩弹窗**。

### HTML（异步按钮示例）

```html
<button type="button" class="layui-btn layui-btn-primary layui-btn-sm" data-action="requalify">重新质检</button>
<button type="button" class="layui-btn layui-btn-primary" id="rejectOutline">退回重写</button>
<button type="button" class="layui-btn" id="approveOutline">通过大纲并生成</button>
```

### JS 用法

```js
// 1. 轻提示（约 2 秒）
layer.msg('筛选条件已重置');
layer.msg('任务列表已导出为 CSV，共 ' + lastCount + ' 条记录');

// 2. 二次确认：btn[0] 取消，btn[1] 确认；取消不做任何变更
$('#rejectOutline').on('click', function () {
  layer.confirm(
    '确认将《第七次日落》整本大纲退回重写？作者需补充设定后重新提交。',
    { title: '退回整本大纲', btn: ['再看看', '确认退回'], icon: 3 },
    function (index) {
      layer.close(index);
      // 执行退回后的页面状态更新
      layer.msg('整本大纲已退回作者补充设定，预计 30 分钟后可再次提交');
    }
  );
});

// 3. 成功/信息弹层（layer.open type 1）：避免深色头部；动态文本用 .text()，不拼 HTML
var dialogIndex = null;
function openCreatedDialog(info) {
  if (dialogIndex !== null) return; // 防重复弹层
  var $content = $(
    '<div class="ad-success">' +
      '<div class="ad-success-icon"><i class="layui-icon layui-icon-ok-circle" aria-hidden="true"></i></div>' +
      '<h3>创作任务已进入队列</h3>' +
      '<p class="ad-success-desc">系统将先解析设定并生成大纲，约 3—5 分钟后可进入大纲审阅。</p>' +
      '<dl class="ad-desc-list">' +
        '<div><dt>任务编号</dt><dd data-k="no"></dd></div>' +
        '<div><dt>作品名称</dt><dd data-k="title"></dd></div>' +
        '<div><dt>预计完成</dt><dd data-k="eta"></dd></div>' +
      '</dl>' +
    '</div>'
  );
  $content.find('[data-k="no"]').text(info.no);
  $content.find('[data-k="title"]').text(info.title);
  $content.find('[data-k="eta"]').text(info.eta);

  dialogIndex = layer.open({
    type: 1,
    title: false,
    closeBtn: 1,
    area: ['430px', 'auto'],
    shadeClose: true,
    skin: 'ad-layer ad-layer-flush',
    content: $content.prop('outerHTML'),
    btn: ['留在本页', '进入任务详情'],
    yes: function (index) { layer.close(index); },
    btn2: function () { window.location.href = 'task-detail.html'; return false; },
    end: function () { dialogIndex = null; }
  });
}

// 4. 异步按钮：执行中禁用 + 改文案，结束后定稿成功态；重复点击只生效一次
$(document).on('click', '[data-action="requalify"]', function () {
  var $btn = $(this);
  if ($btn.prop('disabled')) return;
  $btn.prop('disabled', true).text('质检中…');
  setTimeout(function () {
    $btn.addClass('is-done').text('已通过'); // 保持 disabled，永久定稿
    layer.msg('第 23 章重新质检完成，当前质量分 89');
  }, 900);
});

// 5. 全屏/专注模式等轻量演示提示
$('#focusModeBtn').on('click', function () {
  layer.msg('已开启专注编辑模式，修改将自动保存');
});
```

**数据契约**：提示文案集中在 `data.messages`（可按页面分组），本模块只演示调用方式。

**边界与要点**：
- 普通成功用 `layer.msg`；不可逆/影响状态的操作必须 `layer.confirm` 或 `layer.open`，且取消按钮在左、主操作在右。
- 弹层内按钮使用 `layer` 的 `btn` 配置或内置 `.layui-btn`；不用原生 `alert/confirm/prompt`。
- 防重复：同步提交用状态标记（M-05 `submitting`）+ `layer.open` 单例检测；异步按钮先禁用再 `setTimeout`。
- 关闭按钮/ESC/遮罩行为遵循 Layui 默认；`end` 回调里复位本地状态（如 `dialogIndex = null`）。

---

## M-07 · 详情面板（Tabs / 键值列表 / 时间线筛选 / 可编辑预览）

**用途**：详情页或抽屉内的信息面板 —— 信息 Tabs（创作设定/章节大纲）、日志/审阅时间线及筛选、可编辑正文预览与字数统计。Tab 用 Layui 2.13 `tabs` 模块；时间线用 `layui-timeline`；日志筛选用 `tabs` 分段皮肤。

### HTML

```html
<!-- 信息 Tabs（结构由 tabs 模块绑定；通用类只负责皮肤） -->
<div id="infoTabs">
  <div class="ad-tabs-head" id="infoTabsHead">
    <button type="button" class="ad-tab-btn">创作设定</button>
    <button type="button" class="ad-tab-btn">章节大纲</button>
  </div>
  <div id="infoTabsBody">
    <div class="ad-tab-panel">
      <div class="ad-tag-row">
        <span class="ad-tag ad-tag-primary">都市悬疑</span>
        <span class="ad-tag ad-tag-neutral">全年龄</span>
      </div>
      <h4 class="ad-sub-title">核心梗概</h4>
      <p class="ad-paragraph" data-detail="synopsis"></p>
      <h4 class="ad-sub-title">世界观规则</h4>
      <p class="ad-paragraph" data-detail="worldview"></p>
      <button type="button" class="layui-btn layui-btn-primary layui-btn-fluid" id="viewFullSetting">查看完整设定</button>
    </div>
    <div class="ad-tab-panel">
      <p class="ad-paragraph" data-detail="outlineNote"></p>
      <!-- 卷条目：静态结构，动态字段用 .text() 填入 -->
    </div>
  </div>
</div>

<!-- 日志筛选（分段皮肤）+ 时间线 -->
<div id="logFilterTabs"></div>
<ul class="layui-timeline ad-timeline" id="logList">
  <li class="layui-timeline-item" data-level="info">
    <i class="layui-timeline-axis"></i>
    <div class="layui-timeline-content layui-text">
      <div class="ad-log-time">10:44:18</div>
      <h4 class="ad-log-title">第 28 章正文生成中</h4>
      <p class="ad-log-desc">章节计划 2,300 字，已完成 1,248 字。人物一致性检查通过。</p>
    </div>
  </li>
  <!-- 其余日志项：level = info | warn | error；首条可加 .is-current -->
</ul>

<!-- 可编辑正文预览 + 底部操作 -->
<div class="ad-editor" id="chapterEditor" contenteditable="true" role="textbox" aria-multiline="true" aria-label="章节正文预览" spellcheck="false"></div>
<div class="ad-editor-foot">
  <span class="ad-editor-meta" id="chapterWords">1,248 / 2,300</span>
  <button type="button" class="layui-btn" id="saveChapter">保存修改</button>
</div>
```

### JS 用法

```js
// 1. 信息 Tabs：渲染并监听切换（数据可从 AdminData.taskDetail 读取）
tabs.render({
  elem: '#infoTabs',
  id: 'infoTabs',
  className: 'ad-tabs-underline',
  header: ['#infoTabsHead', '>.ad-tab-btn'],
  body: ['#infoTabsBody', '>.ad-tab-panel']
});
tabs.on('afterChange(infoTabs)', function (info) {
  // info.index：0 = 创作设定，1 = 章节大纲
});

// 2. 日志筛选（分段皮肤）：只控制显隐，不重建数据
tabs.render({
  elem: '#logFilterTabs',
  id: 'logFilterTabs',
  className: 'ad-tabs-segmented',
  header: [{ title: '全部日志' }, { title: '仅异常' }],
  body: [{ content: '' }, { content: '' }]
});
tabs.on('afterChange(logFilterTabs)', function (info) {
  var onlyWarn = info.index === 1;
  $('#logList .layui-timeline-item').each(function () {
    var level = $(this).data('level');
    this.hidden = onlyWarn && level !== 'warn' && level !== 'error';
  });
});

// 3. 详情文本安全填充（不使用 innerHTML）
function fillDetail(key, text) {
  $('[data-detail="' + key + '"]').text(text == null ? '' : text);
}

// 4. 可编辑正文：切换到某章时用 textContent 重建段落（防注入）
function renderChapter(chapter) {
  var editor = document.getElementById('chapterEditor');
  editor.textContent = '';
  (chapter.paragraphs || []).forEach(function (text) {
    var p = document.createElement('p');
    p.textContent = text;
    editor.appendChild(p);
  });
  $('#chapterWords').text(chapter.wordsLabel + ' / ' + chapter.targetWords.toLocaleString('en-US'));
}

// 5. 保存修改：统计去掉空白后的字符数，更新字数并提示当前章节
$('#saveChapter').on('click', function () {
  var n = Number($('#chapterEditor').data('chapterNo')) || 28;
  var count = String($('#chapterEditor').text() || '').replace(/\s+/g, '').length;
  var target = Number($('#chapterEditor').data('targetWords')) || 2300;
  $('#chapterWords').text(count.toLocaleString('en-US') + ' / ' + target.toLocaleString('en-US'));
  layer.msg('第 ' + n + ' 章修改已保存，当前 ' + count + ' 字');
});
```

**数据契约**：`taskDetail.chapters[]`（`no/volumeName/title/status/paragraphs[]/wordsLabel/targetWords/duration/consistency`）、`taskDetail.logs[]`（`time/title/desc/level/current`）。

**边界与要点**：
- Tabs 切换不需要弹 toast；`tabs.change(id, index)` 用于脚本主动切换。
- 禁用章节（29/30）用 `aria-disabled="true"` + 样式减淡，不参与点击切换。
- 可编辑内容只用 `textContent` 写入；切换章节即还原演示数据（演示态不持久化）；保存时章节号取当前章节，禁止写死。
- 日志筛选后「全部」仍保留全部 8 条 DOM，仅切换 `hidden`。
- 时间线节点语义色按 `data-level` 由 CSS 控制（`.ad-timeline`）。

---

## M-08 · 报表图表（ECharts 初始化 / 周期切换 / resize / 降级）

> 依赖 07-1 决策：默认推荐仅 `reports.html` 本地加载 `assets/vendor/echarts/echarts.min.js`；若选纯 Layui 方案，则本模块用 `.ad-meter` + 数据摘要替代，其余模块不变。

### HTML

```html
<section class="ad-card">
  <header class="ad-card-head">
    <div>
      <h2 class="ad-card-title">产量与完成率趋势</h2>
      <p class="ad-card-desc">按统计周期对齐产出字数与整本完成率</p>
    </div>
    <div class="ad-chart-legend" aria-hidden="true">
      <span><i class="ad-legend-dot ad-legend-primary"></i>产出字数</span>
      <span><i class="ad-legend-line ad-legend-warning"></i>完成率</span>
    </div>
  </header>
  <div id="productionChart" class="ad-chart ad-chart-trend" role="img" aria-label="产量与完成率趋势图"></div>
</section>

<!-- 周期切换用 Layui Tabs 分段皮肤 -->
<div id="rangeTabs"></div>
```

### JS 用法

```js
// 1. 图表初始化与更新（同一实例、全量 setOption 避免切换残留）
var charts = []; // { inst, render(range) }

function mountChart(elId, renderFn) {
  var el = document.getElementById(elId);
  if (!el || !window.echarts) return; // 库缺失：保留容器高度，KPI/明细仍正常
  var inst = echarts.init(el);
  charts.push({ inst: inst, render: function (range) { renderFn(inst, range); } });
  window.addEventListener('resize', function () { inst.resize(); });
}

function renderProduction(inst, range) {
  var r = data.reports.ranges[range];
  var colors = { bar: '#2563eb', line: '#f59e0b', axis: '#667085', grid: '#f2f4f7', line2: '#eaecf0', tip: '#101828' };
  inst.setOption({
    grid: { left: 8, right: 8, top: 28, bottom: 4, containLabel: true },
    tooltip: { trigger: 'axis', backgroundColor: colors.tip, borderWidth: 0, textStyle: { color: '#f8fafc' } },
    xAxis: {
      type: 'category', data: r.labels,
      axisLine: { lineStyle: { color: colors.line2 } },
      axisTick: { show: false },
      axisLabel: { color: colors.axis, fontSize: 12 }
    },
    yAxis: [
      { type: 'value', name: '万字', nameTextStyle: { color: colors.axis }, splitLine: { lineStyle: { color: colors.grid } }, axisLabel: { color: colors.axis } },
      { type: 'value', name: '完成率', min: 70, max: 100, nameTextStyle: { color: colors.axis }, splitLine: { show: false }, axisLabel: { color: colors.axis, formatter: '{value}%' } }
    ],
    series: [
      { name: '产出字数', type: 'bar', data: r.production, barMaxWidth: 18, itemStyle: { color: colors.bar, borderRadius: [4, 4, 0, 0] } },
      { name: '整本完成率', type: 'line', yAxisIndex: 1, data: r.completion, smooth: true, symbolSize: 6, lineStyle: { color: colors.line, width: 2.5 }, itemStyle: { color: colors.line } }
    ]
  }, true);
}

function updateCharts(range) {
  charts.forEach(function (c) { c.render(range); });
  $('#rangeLabel').text('当前统计：近 ' + range + ' 天');
}

// 2. 初始化：仅 reports 页加载了 echarts.min.js
mountChart('productionChart', renderProduction);
// 其余两张图表同模式：mountChart('costChart', renderCost); mountChart('genreChart', renderGenre);
// renderCost(inst, range) 读取 ranges[range].costBreakdown；renderGenre(inst) 忽略 range，固定读 30 天口径数据
updateCharts(data.reports.defaultRange);

// 3. 周期切换（Tabs 分段皮肤）
var RANGES = ['7', '30', '90'];
tabs.render({
  elem: '#rangeTabs',
  id: 'rangeTabs',
  className: 'ad-tabs-segmented',
  header: [{ title: '近 7 天' }, { title: '近 30 天' }, { title: '近 90 天' }],
  body: [{ content: '' }, { content: '' }, { content: '' }],
  index: RANGES.indexOf(String(data.reports.defaultRange))
});
tabs.on('afterChange(rangeTabs)', function (info) {
  var range = RANGES[info.index];
  updateKpis(range);   // 页面自己的 KPI 填充函数（读取 data.reports.ranges[range]）
  updateCharts(range); // 仅更新 KPI + 产量图 + 成本构成 + 总成本；题材图/耗时卡/明细表固定近 30 天口径
  layer.msg('报表已切换至近 ' + range + ' 天');
});
```

```js
// ECharts 环形图中心总成本：用 HTML 叠加层（不画在 canvas 里），便于文本与无障碍
// <div class="ad-donut-wrap"><div id="costChart" class="ad-chart ad-chart-donut"></div>
//   <div class="ad-donut-center"><span>总成本</span><strong id="costTotal">¥0万</strong></div></div>
// 切换周期时同时更新：$('#costTotal').text('¥' + r.totalCost + '万');
```

**数据契约**：`data.reports`（`defaultRange`、`ranges['7'|'30'|'90']` 各含 `tasks/completed/rate/words/avgWords/onTime/late/time/cost/totalCost/costBreakdown[4]/labels[]/production[]/completion[]` 与卡片副文案字段）。

**边界与要点**：
- 图表颜色统一取 [03-design-system.md](03-design-system.md) §2.4 色板，不另造颜色；Tooltip 深色是浮层例外。
- 窗口 resize 调 `inst.resize()`；切换周期用 `setOption(option, true)` 全量替换，不销毁重建实例。
- 本地文件缺失（`window.echarts` 未定义）时直接跳过初始化：KPI、耗时消耗卡、题材明细表仍正常渲染，容器保留高度不白屏。
- 图表容器 `role="img"` + `aria-label`；关键数值在 KPI/明细/说明文字中有等价文本，不依赖读图。

---

## 模块化约束（与 01 / 02 对应）

- **复制即用**：每个模块的代码是完整可运行片段（使用真实 Layui 2.13.9 API 与 `AdminData` 演示数据），不交伪代码、不省略关键步骤；演示页实现保持同一写法与同一 `lay-filter`/`lay-event` 命名。
- **不是封装**：不新增组件工厂、JS 组件类、状态管理、事件总线；复用靠 Layui 原生模块 + `.ad-*` 通用类 + 本手册范式。
- **单一入口**：新增列表页 = M-03 + M-04；新增创建/编辑表单 = M-05 + M-06；新增详情页 = M-02 + M-07；新增报表 = M-08。
- **样式不另起炉灶**：页面 HTML 不写 `<style>`、不写静态 `style`（图表容器高度由 `.ad-chart` 及 `.ad-chart-trend`（300px）/ `.ad-chart-donut`（248px）统一类控制，图例色点用 `.ad-legend-primary` / `.ad-legend-warning` 修饰类）；颜色/圆角/间距只用 `admin.css` 的 token 与通用类。
