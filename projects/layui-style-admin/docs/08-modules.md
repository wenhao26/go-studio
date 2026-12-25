# 08 · 模块手册（复制即用的 HTML + JS）

> 定位：模块 = **Layui 原生组件 + `.ad-*` 通用样式 + 本手册代码范式**，不是运行时组件框架。
> 样式与 token 见 [03-design-system.md](03-design-system.md)；目录、配置与路由见 [04-architecture.md](04-architecture.md)；边界见 [02-boundaries.md](02-boundaries.md)。
> 所有片段均以当前示例页为实现来源；复制后只需替换容器 `id`、`lay-filter`、`lay-event` 与数据字段。

## 模块总表

| 模块 | 能力 | 参考页 | Layui 模块 |
|---|---|---|---|
| M-01 | 页面骨架、壳层、菜单、收起态快捷入口 | 全部 | `element`、`dropdown`（封装在 `app.js`） |
| M-02 | 页头、KPI、状态标签、进度条 | `index` / `elements` / `datacenter` | `element` |
| M-03 | 查询筛选 + 数据表格 + 分页 + 批量 | `table` / `table-practice` | `form`、`table`、`tabs` |
| M-04 | 表单、校验、错误摘要、提交弹层 | `form` / `form-practice` | `form`、`layer`、`upload` |
| M-05 | 弹层、确认、加载、抽屉、异步按钮 | `layer` / `table-practice` | `layer` |
| M-06 | Tabs、导航、穿梭框 | `navigation` / `transfer` | `tabs`、`nav`、`transfer` |
| M-07 | 权限树、菜单树、未保存拦截 | `permission-allocation` / `menu-management` | `tree`、`form` |
| M-08 | ECharts、懒初始化、周期切换、缺失降级 | `datacenter` / `data-report` | `tabs` + 本地 ECharts |
| M-09 | 文档示例预览 / HTML / JS 切换与复制 | 含 `.ad-demo` 的页面 | `docs-kit.js` |

## 通用约定

```js
// 动态文本进入 templet / HTML 字符串前必须转义
function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
```

```js
(function () {
  layui.use(['form', 'table', 'layer'], function () {
    var $ = layui.$, form = layui.form, table = layui.table, layer = layui.layer;
    // 页面代码
  });
})();
```

- 页面只写 `.layui-body` 内的内容；壳层由 `app.js` 注入。
- 样式优先复用 `.ad-*` 类与 token；只有综合实战页允许写页面内联 `<style>`。
- 不写内联事件、不引第三方库、不修改 `assets/vendor/layui/`。

---

## M-01 · 页面骨架与壳层

```html
<body class="ad-app" data-page="pageKey">
  <div class="layui-layout layui-layout-admin">
    <div class="layui-body">
      <main class="ad-main">
        <div class="ad-container">
          <!-- 页面内容 -->
        </div>
      </main>
    </div>
  </div>

  <script src="assets/vendor/layui/layui.js"></script>
  <script src="assets/js/config.js"></script>
  <!-- 仅页面使用 AdminData 时加载 -->
  <script src="assets/js/data.js"></script>
  <script src="assets/js/app.js"></script>
  <!-- 仅页面含 .ad-demo 时加载 -->
  <script src="assets/js/docs-kit.js"></script>
  <script src="assets/js/pages/page.js"></script>
</body>
```

新增页面：

1. 复制一个现有页面，修改 `data-page`。
2. 在 `config.js` 的 `pages` 增加标题/面包屑/状态，在 `menu` 增加菜单项。
3. 页面脚本放 `assets/js/pages/`，按需 `layui.use`。
4. 检查菜单高亮、收起态快捷入口、移动端抽屉、控制台无报错。

壳层公共方法：

```js
AdminApp.updateNavBadge('pageKey', { count: 3, tone: 'warning', suffix: ' 待审' });
AdminApp.openSidebar();
AdminApp.closeSidebar();
AdminApp.toggleCollapse();
```

收起态快捷入口由 `app.js` 自动生成，不需要页面写 HTML。父项菜单示例：

```js
{
  key: 'data', title: '数据查询与展示', icon: 'layui-icon-chart', open: true,
  children: [
    { key: 'table', title: '数据查询与表格', href: 'table.html', icon: 'layui-icon-table' },
    { key: 'data-report', title: '数据报表', href: 'data-report.html', icon: 'layui-icon-chart-screen' }
  ]
}
```

---

## M-02 · 页头、KPI 与状态展示

```html
<header class="ad-page-head">
  <div>
    <h1>页面标题</h1>
    <p class="ad-page-desc">页面说明，保持一行到两行。</p>
  </div>
  <div class="ad-page-actions">
    <a class="layui-btn layui-btn-primary" href="index.html">次要操作</a>
    <button class="layui-btn" type="button">主要操作</button>
  </div>
</header>

<div class="ad-kpi-grid">
  <article class="ad-kpi">
    <div class="ad-kpi-top">
      <span class="ad-kpi-label">指标名称</span>
      <span class="ad-kpi-icon layui-icon layui-icon-chart" aria-hidden="true"></span>
    </div>
    <div class="ad-kpi-value"><strong class="ad-num">128</strong><span class="ad-kpi-unit">个</span></div>
    <p class="ad-kpi-note"><span class="ad-dot ad-dot-success"></span>较上周 +12%</p>
  </article>
</div>

<span class="ad-tag ad-tag-success">正常</span>
<span class="ad-tag ad-tag-warning">待处理</span>
<span class="ad-tag ad-tag-danger">异常</span>

<div class="ad-meter" aria-hidden="true">
  <span class="ad-meter-fill ad-meter-primary" style="width:68%"></span>
</div>
```

| 类 | 用途 |
|---|---|
| `.ad-tag-primary/success/warning/danger/neutral/violet` | 软底状态标签 |
| `.ad-dot-success/warning/danger/primary` | 状态圆点 |
| `.ad-meter-*` | 细进度条着色；页面级进度仍用 `layui-progress` |
| `.ad-num` / `.ad-mono` | 等宽数字 |

---

## M-03 · 查询筛选 + 数据表格

HTML：

```html
<section class="ad-card ad-table-card">
  <form class="layui-form ad-filters" lay-filter="pageFilter">
    <div class="ad-search-field">
      <i class="layui-icon layui-icon-search" aria-hidden="true"></i>
      <input class="layui-input" name="keyword" placeholder="关键词" autocomplete="off">
    </div>
    <div class="ad-filter-item">
      <select name="status"><option value="">全部状态</option></select>
    </div>
    <button class="layui-btn" lay-submit lay-filter="pageSearch" type="button">查询</button>
    <button class="layui-btn layui-btn-primary" id="pageReset" type="button">重置</button>
  </form>
  <table id="pageTable" lay-filter="pageTable"></table>
</section>
```

JS：

```js
var rows = window.AdminData ? AdminData.tasks : [];

table.render({
  elem: '#pageTable',
  id: 'pageTable',
  data: rows,
  page: { curr: 1, limit: 10, limits: [10, 20, 50] },
  text: { none: '没有符合条件的数据' },
  cols: [[
    { type: 'checkbox', fixed: 'left' },
    { field: 'title', title: '名称', minWidth: 180 },
    { field: 'status', title: '状态', width: 110, templet: function (d) {
      return '<span class="ad-tag ad-tag-' + (d.status === 'error' ? 'danger' : 'success') + '">' +
        esc(d.status) + '</span>';
    } },
    { fixed: 'right', title: '操作', width: 120, templet: function () {
      return '<a class="ad-link" lay-event="detail">详情</a>';
    } }
  ]]
});

form.on('submit(pageSearch)', function (data) {
  table.reload('pageTable', { page: { curr: 1 }, where: data.field });
  return false;
});

table.on('tool(pageTable)', function (obj) {
  if (obj.event === 'detail') layer.msg('查看：' + obj.data.title);
});
```

边界：

- 查询无结果时用 `text.none` 空态，结果数显示 0。
- 批量栏只在选中数 > 0 时显示。
- 表格容器自身横滚，不让整页横向溢出。
- 接入接口时把 `data` 换成 `url` + `where`。

---

## M-04 · 表单、校验与提交

```html
<form class="layui-form ad-form" id="demoForm" lay-filter="demoForm" autocomplete="off">
  <div class="ad-form-errors" id="formErrors" role="alert" tabindex="-1" hidden></div>

  <div class="ad-form-grid">
    <div class="ad-field">
      <label class="ad-field-label" for="title">名称 <span class="ad-required">*</span></label>
      <input class="layui-input" id="title" name="title" lay-verify="required" maxlength="60">
      <p class="ad-field-error" data-error-for="title" hidden></p>
    </div>
    <div class="ad-field ad-field-full">
      <label class="ad-field-label" for="note">说明</label>
      <textarea class="layui-textarea" id="note" name="note" maxlength="200"></textarea>
    </div>
  </div>

  <div class="ad-form-actions">
    <button class="layui-btn layui-btn-primary" type="reset">取消</button>
    <button class="layui-btn" lay-submit lay-filter="demoSubmit" type="button">提交</button>
  </div>
</form>
```

```js
form.on('submit(demoSubmit)', function (data) {
  var errors = [];
  if (!String(data.field.title || '').trim()) errors.push({ field: 'title', message: '请输入名称' });
  if (errors.length) {
    var box = document.getElementById('formErrors');
    box.hidden = false;
    box.textContent = '请检查：' + errors.map(function (e) { return e.message; }).join('；');
    box.focus();
    return false;
  }
  layer.open({
    type: 1,
    title: '提交成功',
    area: ['420px', 'auto'],
    content: '<div class="ad-success"><div class="ad-success-icon layui-icon layui-icon-ok"></div>' +
      '<h3>已提交</h3><p class="ad-success-desc">这是演示提交，不会写入后端。</p></div>'
  });
  return false;
});
```

边界：

- 校验失败必须同时给顶部摘要和字段内联错误，不只依赖 toast。
- 异步提交：按钮立即禁用 + 文案「进行中…」，结束再恢复；不可重复触发。
- 文件上传用 `upload.render({ auto: false })`，只做本地预览。

---

## M-05 · 弹层、确认、加载与抽屉

```js
layer.msg('操作完成');

layer.confirm('确认删除这条记录？', { title: '删除确认', btn: ['删除', '取消'] }, function (index) {
  layer.close(index);
  layer.msg('已删除（演示）');
});

var loadIndex = layer.load(1);
setTimeout(function () { layer.close(loadIndex); }, 800);
```

抽屉优先在壳层内打开，避免被 iframe 裁剪：

```js
if (window.parent && window.parent !== window) {
  window.parent.postMessage({
    type: 'ad:drawer',
    title: '详情',
    offset: 'r',
    content: '<div class="ad-container"><p class="ad-paragraph">抽屉内容</p></div>'
  }, '*');
} else {
  layer.open({ type: 1, title: '详情', offset: 'r', area: ['360px', '100%'], content: '...' });
}
```

壳层收到 `ad:drawer` 后使用 `layer.open` 全页抽屉，遮罩覆盖顶栏与侧栏。跨 iframe 消息只允许同源；`file://` 下 origin 为 `null`。

---

## M-06 · Tabs、导航与穿梭框

```html
<div class="layui-tabs ad-tabs-underline" id="demoTabs">
  <ul class="layui-tabs-header">
    <li class="layui-this">概览</li>
    <li>明细</li>
  </ul>
  <div class="layui-tabs-body">
    <div class="layui-tabs-item layui-show">概览内容</div>
    <div class="layui-tabs-item">明细内容</div>
  </div>
</div>
```

```js
layui.use(['tabs'], function () {
  var tabs = layui.tabs;
  tabs.render({ elem: '#demoTabs' });
  tabs.on('afterChange(demoTabs)', function (info) {
    // info.index
  });
});
```

穿梭框：

```js
transfer.render({
  elem: '#demoTransfer',
  id: 'demoTransfer',
  data: [{ value: '1', title: '选项一' }],
  title: ['待选', '已选'],
  showSearch: true,
  onchange: function (data, index) {
    // data 为当前侧数据
  }
});
```

---

## M-07 · 权限树与菜单树

```js
tree.render({
  elem: '#permTree',
  id: 'permTree',
  showCheckbox: true,
  data: permissionData,
  oncheck: function (obj) {
    // obj.data 当前节点，obj.checked 是否勾选
  }
});

var checked = tree.getChecked('permTree');
```

边界：

- 未保存修改拦截：切换角色/关闭页面前比较当前勾选与快照，有差异时 `layer.confirm`。
- 删除树节点必须递归处理子节点，并防止父级循环引用。
- 权限树数据只读渲染，页面内状态保存在脚本作用域。

---

## M-08 · ECharts 图表

```html
<div class="ad-chart ad-chart-trend" id="trendChart" role="img" aria-label="趋势图"></div>
```

```js
layui.use(['tabs'], function () {
  var chart = null;
  function renderChart() {
    if (!window.echarts) {
      document.getElementById('trendChart').innerHTML =
        '<div class="ad-empty"><p class="ad-empty-title">图表库未加载</p>' +
        '<p class="ad-empty-desc">已降级为数据摘要。</p></div>';
      return;
    }
    if (!chart) chart = echarts.init(document.getElementById('trendChart'));
    chart.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 16, right: 16, top: 24, bottom: 24, containLabel: true },
      xAxis: { type: 'category', data: ['周一', '周二', '周三'] },
      yAxis: { type: 'value' },
      series: [{ type: 'line', smooth: true, data: [12, 18, 15] }]
    });
  }
  renderChart();
  window.addEventListener('resize', function () { if (chart) chart.resize(); });
});
```

边界：

- ECharts 只在图表页加载；缺失时展示降级空态，不抛异常。
- 隐藏 iframe 中初始化图表需在 `resize` 或页面激活后调用 `chart.resize()`。
- 图表容器必须有固定高度与 `role="img"` / `aria-label`。

---

## M-09 · 文档示例（docs-kit）

```html
<div class="ad-demo" data-demo="demo-id" data-title="示例标题" data-tags="M-02,标签">
  <div class="ad-demo-stage">
    <!-- 可运行示例 -->
  </div>
</div>
```

```js
if (window.DocsKit) {
  window.DocsKit.registerJs({ 'demo-id': 'layui.use([...], function () { ... });' });
}
```

`docs-kit.js` 自动捕获 `.ad-demo-stage` 的原始 HTML，生成「示例预览 / HTML / JS」切换与复制；JS 片段通过 `registerJs` 注册。示例页脚本必须在 `docs-kit.js` 之后执行。

---

## 检查清单

- [ ] 页面只写 `.ad-container` 内容，不复制壳层 HTML。
- [ ] 动态 HTML 全部经 `esc()`；不使用内联事件。
- [ ] 表格/表单/Tabs/弹层均使用 Layui 原生组件。
- [ ] 新增页面已注册 `config.js` 的 `pages` 与 `menu`。
- [ ] 收起态快捷入口、移动端抽屉、路由缓存正常。
- [ ] 控制台无报错，无横向溢出，`file://` 与静态 HTTP 均可运行。
