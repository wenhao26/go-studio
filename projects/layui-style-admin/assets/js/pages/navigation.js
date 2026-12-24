/* Tabs 与 Dropdown 文档页：基础 Tabs、双皮肤切换与 dropdown.render 演示。 */
(function () {
  var basicJs = [
    "layui.use(['tabs', 'layer'], function () {",
    '  var tabs = layui.tabs, layer = layui.layer;',
    '  tabs.render({',
    "    elem: '#docBasicTabs', id: 'docBasicTabs',",
    "    header: [{ title: '全部' }, { title: '生成中' }, { title: '已完成' }],",
    "    body: [{ content: '全部任务列表' }, { content: '正在生成的任务' }, { content: '已完成任务' }]",
    '  });',
    "  tabs.on('afterChange(docBasicTabs)', function (info) { layer.msg('第 ' + (info.index + 1) + ' 个页签'); });",
    '});'
  ].join('\n');

  var skinJs = [
    "tabs.render({ elem: '#docUnderlineTabs', className: 'ad-tabs-underline', header: [{ title: '创作设定' }, { title: '章节大纲' }], body: [{ content: '…' }, { content: '…' }] });",
    "tabs.render({ elem: '#docSegmentedTabs', className: 'ad-tabs-segmented', header: [{ title: '日维度' }, { title: '周维度' }, { title: '月维度' }], body: [{ content: '…' }, { content: '…' }, { content: '…' }] });",
    '// 与筛选下拉双向同步',
    "tabs.on('afterChange(docStatusTabs)', function (info) {",
    '  var value = STATUS_LIST[info.index].value;',
    "  $('#taskStatus').val(value);",
    "  form.render('select');",
    '});'
  ].join('\n');

  var dropdownJs = [
    "layui.use(['dropdown', 'layer'], function () {",
    '  var dropdown = layui.dropdown, layer = layui.layer;',
    '  // 数组数据',
    '  dropdown.render({',
    "    elem: '#docDropdownBtn',",
    "    data: [{ id: 'export', title: '导出 JSON 配置' }, { id: 'copy', title: '另存为新模板' }, { type: '-' }, { id: 'archive', title: '归档任务', disabled: true }],",
    "    click: function (item) { layer.msg('已执行：' + (item.title || '')); }",
    '  });',
    '  // 联动 select 写法（官方常见：把一个 select 的选项转成 dropdown 数据）',
    '  // dropdown.render({ elem: \'#selectDemo\', trigger: \'click\', data: [...] });',
    '});'
  ].join('\n');

  var navJs = [
    "// layui-nav 横向导航（app.js 已执行 element.render('nav')）",
    '<ul class="layui-nav" lay-filter="docTopNav">',
    '  <li class="layui-nav-item layui-this"><a href="javascript:;">概览</a></li>',
    '  <li class="layui-nav-item"><a href="javascript:;">组件</a></li>',
    '</ul>',
    '// 面包屑结构（.ad-breadcrumb）',
    '<nav class="ad-breadcrumb" aria-label="面包屑">',
    '  <a class="ad-crumb-home" href="index.html"><i class="layui-icon layui-icon-home"></i></a>',
    '  <span class="ad-crumb-sep">/</span><span class="ad-crumb-group">交互组件</span>',
    '  <span class="ad-crumb-sep">/</span><span class="ad-crumb-current">导航与 Tabs</span>',
    '</nav>'
  ].join('\n');

  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'nav-basic': navJs,
      'tabs-basic': basicJs,
      'tabs-skin': skinJs,
      'dropdown-basic': dropdownJs
    });
  }

  layui.use(['tabs', 'dropdown', 'layer', 'form'], function () {
    var $ = layui.$, form = layui.form, tabs = layui.tabs, dropdown = layui.dropdown, layer = layui.layer;

    tabs.render({
      elem: '#docBasicTabs', id: 'docBasicTabs',
      header: [{ title: '全部' }, { title: '生成中' }, { title: '已完成' }],
      body: [
        { content: '<p class="ad-card-desc">全部任务列表：共 12 条演示任务。</p>' },
        { content: '<p class="ad-card-desc">正在生成：3 个任务正在自动排队执行。</p>' },
        { content: '<p class="ad-card-desc">已完成：3 个任务已通过终稿质检。</p>' }
      ]
    });

    tabs.render({
      elem: '#docUnderlineTabs', id: 'docUnderlineTabs', className: 'ad-tabs-underline',
      header: [{ title: '创作设定' }, { title: '章节大纲' }],
      body: [
        { content: '<p class="ad-card-desc">使用 .ad-tabs-underline 作为容器皮肤，适合内容面板切换。</p>' },
        { content: '<p class="ad-card-desc">共 3 卷 60 章，点击标签或左右方向键可键盘切换。</p>' }
      ]
    });
    tabs.render({
      elem: '#docSegmentedTabs', id: 'docSegmentedTabs', className: 'ad-tabs-segmented',
      header: [{ title: '日维度' }, { title: '周维度' }, { title: '月维度' }],
      body: [
        { content: '<p class="ad-card-desc">分段胶囊皮肤常用于周期切换与局部筛选。</p>' },
        { content: '<p class="ad-card-desc">当前为周维度统计视角。</p>' },
        { content: '<p class="ad-card-desc">当前为月维度统计视角。</p>' }
      ]
    });

    tabs.on('afterChange(docBasicTabs)', function (info) {
      layer.msg('已切换到第 ' + (info.index + 1) + ' 个页签');
    });

    dropdown.render({
      elem: '#docDropdownBtn',
      data: [
        { id: 'export', title: '导出 JSON 配置' },
        { id: 'copy', title: '另存为新模板' },
        { type: '-' },
        { id: 'archive', title: '归档任务', disabled: true }
      ],
      click: function (item) { layer.msg('已执行下拉操作：' + (item.title || '')); }
    });
  });
})();
