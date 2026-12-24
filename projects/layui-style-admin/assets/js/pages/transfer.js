/* 穿梭框文档页：基础穿梭、搜索/禁用项与 onchange/getData 回显演示。 */
(function () {
  var basicJs = [
    "layui.use(['transfer'], function () {",
    '  var $ = layui.$, transfer = layui.transfer;',
    '  function renderStatus() {',
    "    var list = transfer.getData('docTransferBasic') || [];",
    '    var titles = list.map(function (item) { return item.title; });',
    "    $('#docTransferBasicStatus').text('当前已选 ' + list.length + ' 项：' + (titles.join('、') || '无'));",
    '  }',
    '  transfer.render({',
    "    elem: '#docTransferBasic',",
    "    id: 'docTransferBasic',",
    '    data: [',
    "      { value: 'title', title: '作品标题' },",
    "      { value: 'channel', title: '投放频道' },",
    "      { value: 'owner', title: '负责人' },",
    "      { value: 'priority', title: '优先级' },",
    "      { value: 'dueDate', title: '截止日期' },",
    "      { value: 'tags', title: '内容标签' },",
    "      { value: 'outline', title: '章节大纲' },",
    "      { value: 'reviewer', title: '复核人' }",
    '    ],',
    "    value: ['title', 'priority', 'owner'],",
    "    title: ['可选字段', '已选字段'],",
    '    width: 240,',
    '    height: 320,',
    '    onchange: function () { renderStatus(); }',
    '  });',
    '  renderStatus();',
    '});'
  ].join('\n');

  var searchJs = [
    "layui.use(['transfer'], function () {",
    '  var $ = layui.$, transfer = layui.transfer;',
    '  function renderStatus() {',
    "    var list = transfer.getData('docTransferSearch') || [];",
    '    var titles = list.map(function (item) { return item.title; });',
    "    $('#docTransferSearchStatus').text('当前已授权 ' + list.length + ' 个角色：' + (titles.join('、') || '无'));",
    '  }',
    '  transfer.render({',
    "    elem: '#docTransferSearch',",
    "    id: 'docTransferSearch',",
    '    data: [',
    "      { value: 'editor', title: '内容编辑' },",
    "      { value: 'reviewer', title: '内容复核' },",
    "      { value: 'publisher', title: '发布管理员' },",
    "      { value: 'analyst', title: '数据查看' },",
    "      { value: 'operator', title: '运营活动' },",
    "      { value: 'admin', title: '超级管理员（内置）', disabled: true }",
    '    ],',
    "    value: ['editor', 'reviewer'],",
    "    title: ['待授权角色', '已授权角色'],",
    '    showSearch: true,',
    '    width: 240,',
    '    height: 300,',
    '    onchange: function () { renderStatus(); }',
    '  });',
    '  renderStatus();',
    '});'
  ].join('\n');

  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'transfer-basic': basicJs,
      'transfer-search': searchJs
    });
  }

  layui.use(['transfer'], function () {
    var $ = layui.$, transfer = layui.transfer;

    function renderStatus(statusSel, id, prefix) {
      var list = transfer.getData(id) || [];
      var titles = list.map(function (item) { return item.title; });
      $(statusSel).text(prefix + list.length + ' 项：' + (titles.join('、') || '无'));
    }

    transfer.render({
      elem: '#docTransferBasic',
      id: 'docTransferBasic',
      data: [
        { value: 'title', title: '作品标题' },
        { value: 'channel', title: '投放频道' },
        { value: 'owner', title: '负责人' },
        { value: 'priority', title: '优先级' },
        { value: 'dueDate', title: '截止日期' },
        { value: 'tags', title: '内容标签' },
        { value: 'outline', title: '章节大纲' },
        { value: 'reviewer', title: '复核人' }
      ],
      value: ['title', 'priority', 'owner'],
      title: ['可选字段', '已选字段'],
      width: 240,
      height: 320,
      onchange: function () {
        renderStatus('#docTransferBasicStatus', 'docTransferBasic', '当前已选 ');
      }
    });
    renderStatus('#docTransferBasicStatus', 'docTransferBasic', '当前已选 ');

    transfer.render({
      elem: '#docTransferSearch',
      id: 'docTransferSearch',
      data: [
        { value: 'editor', title: '内容编辑' },
        { value: 'reviewer', title: '内容复核' },
        { value: 'publisher', title: '发布管理员' },
        { value: 'analyst', title: '数据查看' },
        { value: 'operator', title: '运营活动' },
        { value: 'admin', title: '超级管理员（内置）', disabled: true }
      ],
      value: ['editor', 'reviewer'],
      title: ['待授权角色', '已授权角色'],
      showSearch: true,
      width: 240,
      height: 300,
      onchange: function () {
        renderStatus('#docTransferSearchStatus', 'docTransferSearch', '当前已授权 ');
      }
    });
    renderStatus('#docTransferSearchStatus', 'docTransferSearch', '当前已授权 ');
  });
})();
