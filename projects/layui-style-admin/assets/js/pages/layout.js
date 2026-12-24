/* 布局与壳层文档页：注册骨架与配置示例代码。 */
(function () {
  var shellHtml = [
    '<body class="ad-app" data-page="your-page">',
    '  <div class="layui-layout layui-layout-admin">',
    '    <!-- app.js 自动注入 .layui-header / .layui-side / .ad-side-mask -->',
    '    <div class="layui-body">',
    '      <main class="ad-main">',
    '        <div class="ad-container">',
    '          <div class="ad-docs-layout">',
    '            <div class="ad-docs-main"><!-- 页面内容 --></div>',
    '            <aside class="ad-docs-toc"><!-- 本页目录 --></aside>',
    '          </div>',
    '        </div>',
    '      </main>',
    '    </div>',
    '  </div>',
    '</body>'
  ].join('\n');

  var shellJs = [
    '// config.js：新增页面与菜单项',
    'AdminConfig.menu[0].items.push({ key: "guide", title: "新手指南", href: "guide.html", icon: "layui-icon-read" });',
    'AdminConfig.pages.guide = {',
    '  title: "新手指南",',
    '  crumb: [{ text: "开始" }, { text: "新手指南" }],',
    '  status: { tone: "success", text: "示例状态" }',
    '};'
  ].join('\n');

  var configJs = [
    '// config.js 片段',
    'menu: [{',
    '  group: "数据与展示",',
    '  items: [',
    '    { key: "table", title: "数据查询与表格", href: "table.html", icon: "layui-icon-table" },',
    '    { key: "datacenter", title: "数据中心与图表", href: "datacenter.html", icon: "layui-icon-chart" }',
    '  ]',
    '}],',
    'pages: {',
    '  table: {',
    '    title: "数据查询与表格",',
    '    crumb: [{ text: "数据与展示" }, { text: "数据查询与表格" }],',
    '    status: { tone: "success", text: "多条件查询 · table · 批量操作" }',
    '  }',
    '}'
  ].join('\n');

  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'layout-shell': { html: shellHtml, js: shellJs },
      'layout-config': configJs
    });
  }
})();
