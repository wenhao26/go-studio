/* 数据查询与表格文档页：查询表格范式（6 项条件）、状态 Tabs 联动、Layui Table 分页/复选/批量/行操作。 */
(function () {
  var snippetJs = [
    '// 1. 查询条件状态（标签左置，3 列网格）',
    "var state = { keyword: '', status: '', genre: '', author: '', progress: '', quality: '' };",
    '',
    '// 2. 过滤并浅拷贝（剥离 LAY_CHECKED，避免污染原数据）',
    'function queryTasks() {',
    '  var kw = String(state.keyword || "").trim().toLowerCase();',
    '  return data.tasks.filter(function (t) {',
    '    if (state.status && t.status !== state.status) return false;',
    '    if (state.genre && t.genre !== state.genre) return false;',
    '    if (state.author && t.author !== state.author) return false;',
    '    if (state.progress === "zero" && Number(t.percent) !== 0) return false;',
    '    if (state.progress === "doing" && !(t.percent > 0 && t.percent < 100)) return false;',
    '    if (state.progress === "done" && Number(t.percent) < 100) return false;',
    '    if (state.quality === "high" && Number(t.qualityScore) < 95) return false;',
    '    if (state.quality === "low" && Number(t.qualityScore) >= 85) return false;',
    '    if (kw && (t.title + " " + t.author + " " + t.id).toLowerCase().indexOf(kw) < 0) return false;',
    '    return true;',
    '  }).map(function (t) { var c = layui.$.extend({}, t); delete c.LAY_CHECKED; return c; });',
    '}',
    '',
    '// 3. 表单事件：修改条件立即查询',
    "form.on('select(qStatus)', function (d) { state.status = d.value; syncTabs(d.value); reloadTable(1); });",
    "$('#qKeyword').on('input', function () { state.keyword = this.value; reloadTable(1); });",
    '',
    '// 4. 状态页签 afterChange 使用 info.index（Layui 2.13.9 无 info.to）',
    "tabs.on('afterChange(docStatusTabs)', function (info) {",
    '  var next = STATUS_LIST[info.index];',
    '  state.status = next.value;',
    '  $("#qStatus").val(state.status);',
    '  form.render("select");',
    '  reloadTable(1);',
    '});'
  ].join('\n');
  var snippetFixed = [
    '// 宽表不隐藏字段：多级表头 + 左右固定列 + 数据区横向滚动',
    'table.render({',
    '  elem: "#fixedAddrTable",',
    '  id: "fixedAddrTable",',
    '  data: queryAddresses(),',
    '  height: 420,',
    '  page: { curr: 1, limit: 10, limits: [10, 20] },',
    '  cols: [[',
    '    { field: "contact", title: "联系人", width: 96, rowspan: 2, fixed: "left" },',
    '    { title: "联系方式", colspan: 3, align: "center" },',
    '    { title: "常用地址", colspan: 5, align: "center" },',
    '    { title: "结算信息", colspan: 3, align: "center" },',
    '    { title: "操作", width: 164, rowspan: 2, fixed: "right", align: "center", templet: "#addrBar" }',
    '  ], [',
    '    { field: "phone", title: "手机", width: 124 },',
    '    { field: "email", title: "邮箱", width: 176 },',
    '    // ...其余字段保持 width 累加超过容器宽度即可触发数据区横向滚动',
    '    { field: "cycle", title: "结算周期", width: 88 }',
    '  ]]',
    '});'
  ].join('\n');
  if (window.DocsKit) {
    window.DocsKit.registerJs({ 'table-full': snippetJs, 'table-fixed': snippetFixed });
  }
  layui.use(['form', 'table', 'tabs', 'layer'], function () {
    var $ = layui.$, form = layui.form, table = layui.table, tabs = layui.tabs, layer = layui.layer;
    var data = window.AdminData;
    var state = { keyword: '', status: '', genre: '', author: '', progress: '', quality: '' };
    var lastCount = 0;
    var currentPageNo = 1;
    function esc(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function uniqueValues(list, key) {
      return list.map(function (item) { return item[key]; }).filter(function (v, i, arr) { return v && arr.indexOf(v) === i; });
    }
    function fillSelect(id, values) {
      var $sel = $('#' + id);
      values.forEach(function (v) { $sel.append($('<option>').attr('value', v).text(v)); });
    }
    fillSelect('qGenre', uniqueValues(data.tasks, 'genre'));
    fillSelect('qAuthor', uniqueValues(data.tasks, 'author'));
    form.render('select');
    var STATUS_LIST = [
      { value: '', title: '全部', field: null },
      { value: 'generating', title: '生成中', field: 'generating' },
      { value: 'pendingOutline', title: '待审大纲', field: 'pendingOutline' },
      { value: 'completed', title: '已完成', field: 'completed' },
      { value: 'paused', title: '已暂停', field: 'paused' },
      { value: 'error', title: '异常', field: 'error' }
    ];
    tabs.render({
      elem: '#docStatusTabs',
      id: 'docStatusTabs',
      className: 'ad-tabs-underline',
      header: STATUS_LIST.map(function (s) {
        var count = s.field ? data.tasks.filter(function (t) { return t.status === s.field; }).length : data.tasks.length;
        var cls = s.field === 'pendingOutline' ? ' ad-tab-count-warning' : (s.field === 'error' ? ' ad-tab-count-danger' : '');
        return { title: s.title + '<span class="ad-tab-count' + cls + '">' + count + '</span>' };
      }),
      body: STATUS_LIST.map(function () { return { content: '' }; })
    });
    function queryTasks() {
      var kw = String(state.keyword || '').trim().toLowerCase();
      return data.tasks.filter(function (t) {
        if (state.status && t.status !== state.status) return false;
        if (state.genre && t.genre !== state.genre) return false;
        if (state.author && t.author !== state.author) return false;
        var pct = Number(t.percent) || 0;
        if (state.progress === 'zero' && pct !== 0) return false;
        if (state.progress === 'doing' && !(pct > 0 && pct < 100)) return false;
        if (state.progress === 'done' && pct < 100) return false;
        var score = Number(t.qualityScore) || 0;
        if (state.quality === 'high' && score < 95) return false;
        if (state.quality === 'good' && !(score >= 90 && score < 95)) return false;
        if (state.quality === 'mid' && !(score >= 85 && score < 90)) return false;
        if (state.quality === 'low' && score >= 85) return false;
        if (kw && (t.title + ' ' + t.author + ' ' + t.id).toLowerCase().indexOf(kw) < 0) return false;
        return true;
      }).map(function (t) {
        var copy = $.extend({}, t);
        delete copy.LAY_CHECKED;
        return copy;
      });
    }
    function syncTabsToStatus(status) {
      for (var i = 0; i < STATUS_LIST.length; i++) {
        if (STATUS_LIST[i].value === status) { tabs.change('docStatusTabs', i); break; }
      }
    }
    function readFilters() {
      state.keyword = $('#qKeyword').val();
      state.status = $('#qStatus').val();
      state.genre = $('#qGenre').val();
      state.author = $('#qAuthor').val();
      state.progress = $('#qProgress').val();
      state.quality = $('#qQuality').val();
    }
    $('#qKeyword').on('input', function () { readFilters(); reloadTable(1); });
    $('#qKeyword').on('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); readFilters(); reloadTable(1); } });
    form.on('select(qStatus)', function (d) { state.status = d.value; syncTabsToStatus(d.value); reloadTable(1); });
    form.on('select(qGenre)', function (d) { state.genre = d.value; reloadTable(1); });
    form.on('select(qAuthor)', function (d) { state.author = d.value; reloadTable(1); });
    form.on('select(qProgress)', function (d) { state.progress = d.value; reloadTable(1); });
    form.on('select(qQuality)', function (d) { state.quality = d.value; reloadTable(1); });
    tabs.on('afterChange(docStatusTabs)', function (info) {
      var next = STATUS_LIST[info.index];
      if (!next || next.value === state.status) return;
      state.status = next.value;
      $('#qStatus').val(state.status);
      form.render('select');
      reloadTable(1);
    });
    $('#qSearch').on('click', function () { readFilters(); reloadTable(1); });
    function resetAll() {
      state = { keyword: '', status: '', genre: '', author: '', progress: '', quality: '' };
      $('#qKeyword').val('');
      $('#qStatus, #qGenre, #qAuthor, #qProgress, #qQuality').val('');
      form.render('select');
      tabs.change('docStatusTabs', 0);
      reloadTable(1);
    }
    $('#qReset').on('click', function () { resetAll(); layer.msg('筛选条件已重置'); });
    $('#docEmptyReset').on('click', function () { resetAll(); layer.msg('筛选条件已重置'); });
    $('#qExport').on('click', function () { layer.msg('任务列表已导出为 CSV，共 ' + lastCount + ' 条记录'); });
    $('#docNewTask').on('click', function () { layer.msg('演示态：可接入 layer.open 表单弹窗或跳转创建页'); });
    function statusTag(status) {
      var map = {
        generating: { cls: 'primary', text: '生成中', dot: '<i class="ad-dot ad-dot-pulse"></i>' },
        pendingOutline: { cls: 'warning', text: '待审大纲', dot: '<i class="ad-dot"></i>' },
        completed: { cls: 'success', text: '已完成', dot: '<i class="layui-icon layui-icon-ok" aria-hidden="true"></i>' },
        paused: { cls: 'neutral', text: '已暂停', dot: '<i class="layui-icon layui-icon-pause" aria-hidden="true"></i>' },
        error: { cls: 'danger', text: '异常', dot: '<i class="ad-dot"></i>' }
      };
      var s = map[status] || { cls: 'neutral', text: status || '—', dot: '' };
      return '<span class="ad-tag ad-tag-' + s.cls + '">' + s.dot + esc(s.text) + '</span>';
    }
    function rowActions(d) {
      var act = {
        generating: [{ e: 'detail', t: '详情', href: 'table.html' }, { e: 'pause', t: '暂停' }],
        pendingOutline: [{ e: 'review', t: '审阅大纲', href: 'table.html' }, { e: 'notify', t: '提醒' }],
        completed: [{ e: 'export', t: '导出' }, { e: 'recheck', t: '复核' }],
        paused: [{ e: 'review', t: '审阅', href: 'table.html' }, { e: 'resume', t: '继续' }],
        error: [{ e: 'retry', t: '重试' }, { e: 'help', t: '求助' }]
      }[d.status] || [];
      return act.map(function (a) {
        return a.href
          ? '<a class="ad-link" href="' + esc(a.href) + '">' + esc(a.t) + '</a>'
          : '<button type="button" class="ad-link" lay-event="' + esc(a.e) + '">' + esc(a.t) + '</button>';
      }).join('<span class="ad-op-sep" aria-hidden="true"></span>');
    }
    function syncBulkBar() {
      var n = table.checkStatus('docTaskTable').data.length;
      $('#docBulkBar').prop('hidden', n === 0);
      $('#docBulkCount').text(n);
    }
    function updateRangeText(curr, total) {
      if (!total) { $('#docRangeText').text('共 0 条任务'); return; }
      var from = (curr - 1) * 10 + 1;
      var to = Math.min(curr * 10, total);
      $('#docRangeText').text('显示第 ' + from + '—' + to + ' 条，共 ' + total + ' 条任务');
    }
    function reloadTable(curr) {
      currentPageNo = curr || 1;
      table.reload('docTaskTable', { data: queryTasks(), page: { curr: currentPageNo, limit: 10, limits: [10] } });
      scheduleOverflowFix();
    }
    function tableHostWidth() {
      var view = document.querySelector('.ad-crud-table .layui-table-view'), host = document.querySelector('.ad-crud-table');
      if (view) return view.clientWidth;
      if (!host) return 1200;
      var cs = getComputedStyle(host);
      return host.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    }
    var HIDE_ORDER = ['createdAt', 'cost', 'editor', 'eta', 'model', 'wordsLabel', 'priority', 'taskType', 'updated', 'quality', 'genre', 'status', 'percent'];
    var COL_MIN_WIDTH = {
      updated: 84, quality: 64, genre: 78, status: 88, percent: 98,
      taskType: 66, priority: 58, wordsLabel: 70, model: 90, editor: 66, eta: 92, createdAt: 84, cost: 66
    };
    var TABLE_MIN_WIDTH = 1292;
    function hiddenCols(width) {
      var hidden = {};
      var total = TABLE_MIN_WIDTH;
      var limit = Math.max(0, width - 12);
      for (var i = 0; i < HIDE_ORDER.length && total > limit; i++) {
        hidden[HIDE_ORDER[i]] = true;
        total -= COL_MIN_WIDTH[HIDE_ORDER[i]];
      }
      return hidden;
    }
    function colsKey(width) {
      var hidden = hiddenCols(width);
      return HIDE_ORDER.map(function (k) { return hidden[k] ? '1' : '0'; }).join('');
    }
    function responsiveCols(width) {
      var hide = hiddenCols(width);
      return [[
        { type: 'checkbox', width: 40 },
        {
          field: 'title', title: '作品信息', minWidth: 140, templet: function (d) {
            return '<div class="ad-table-title">' +
              '<span class="ad-mark ad-mark-sm ad-mark-' + esc(d.markTone || 'primary') + '">' + esc(d.mark || '') + '</span>' +
              '<div><a class="ad-link ad-link-strong" href="' + esc(d.href || 'table.html') + '">《' + esc(d.title) + '》</a>' +
              '<div class="ad-mono">' + esc(d.id) + '</div></div></div>';
          }
        },
        {
          field: 'taskType', title: '任务类型', width: 66, hide: hide.taskType, templet: function (d) {
            var tone = d.taskType === '整本' ? 'neutral' : (d.taskType === '番外' ? 'violet' : 'primary');
            return '<span class="ad-tag ad-tag-' + tone + '">' + esc(d.taskType || '—') + '</span>';
          }
        },
        {
          field: 'genre', title: '题材/作者', width: 78, hide: hide.genre, templet: function (d) {
            return '<div class="ad-cell-main">' + esc(d.genre) + '</div><div class="ad-cell-sub">' + esc(d.author) + '</div>';
          }
        },
        {
          field: 'priority', title: '优先级', width: 58, hide: hide.priority, templet: function (d) {
            var tone = d.priority === '高' ? 'danger' : (d.priority === '中' ? 'warning' : 'neutral');
            return '<span class="ad-tag ad-tag-' + tone + '">' + esc(d.priority || '—') + '</span>';
          }
        },
        {
          field: 'percent', title: '生成进度', minWidth: 98, hide: hide.percent, templet: function (d) {
            var pct = Math.max(0, Math.min(100, Number(d.percent) || 0));
            return '<div class="ad-progress-cell">' +
              '<div class="ad-progress-meta"><span>' + esc(d.chaptersDone) + '/' + esc(d.chaptersTotal) + ' 章</span><span>' + esc(d.percentLabel || (pct + '%')) + '</span></div>' +
              '<div class="ad-meter" aria-hidden="true"><span class="ad-meter-fill ad-meter-' + esc(d.progressTone || 'primary') + '" style="width:' + pct + '%"></span></div></div>';
          }
        },
        { field: 'wordsLabel', title: '字数', width: 70, hide: hide.wordsLabel, templet: function (d) { return '<div class="ad-cell-main ad-num">' + esc(d.wordsLabel || '—') + '</div>'; } },
        {
          field: 'qualityScore', title: '质量分', width: 64, hide: hide.quality, templet: function (d) {
            return '<div class="ad-cell-main ad-num">' + esc(d.qualityScore) + '</div><div class="ad-cell-sub ad-tone-' + esc(d.qualityTone || 'neutral') + '">' + esc(d.qualityNote || '') + '</div>';
          }
        },
        { field: 'status', title: '状态', width: 88, hide: hide.status, templet: function (d) { return statusTag(d.status); } },
        {
          field: 'model', title: '使用模型', width: 90, hide: hide.model, templet: function (d) {
            var parts = String(d.model || '').split(' ');
            return '<div class="ad-cell-main">' + esc(parts.shift() || '—') + '</div><div class="ad-cell-sub">' + esc(parts.join(' ')) + '</div>';
          }
        },
        { field: 'editor', title: '责任编审', width: 66, hide: hide.editor, templet: function (d) { return '<div class="ad-cell-main">' + esc(d.editor || '—') + '</div>'; } },
        { field: 'eta', title: '预计完成', width: 92, hide: hide.eta, templet: function (d) { return '<div class="ad-cell-main ad-num">' + esc(d.eta || '—') + '</div>'; } },
        {
          field: 'updatedAt', title: '最近更新', width: 84, hide: hide.updated, templet: function (d) {
            return '<div class="ad-cell-main ad-num">' + esc(d.updatedAt) + '</div><div class="ad-cell-sub ad-tone-' + esc(d.updatedTone || 'neutral') + '">' + esc(d.updatedNote || '') + '</div>';
          }
        },
        { field: 'createdAt', title: '创建时间', width: 84, hide: hide.createdAt, templet: function (d) { return '<div class="ad-cell-main ad-num">' + esc(d.createdAt || '—') + '</div>'; } },
        { field: 'cost', title: '预估成本', width: 66, hide: hide.cost, templet: function (d) { return '<div class="ad-cell-main ad-num">' + esc(d.cost || '—') + '</div>'; } },
        { title: '操作', width: 108, align: 'right', templet: function (d) { return rowActions(d); } }
      ]];
    }
    function fixTinyTableOverflow() {
      var b = document.querySelector('.ad-crud-table .layui-table-body');
      if (b) { var o = b.scrollWidth - b.clientWidth; b.style.overflowX = o > 0 && o <= 2 ? 'hidden' : ''; }
    }
    function scheduleOverflowFix() { setTimeout(fixTinyTableOverflow, 80); setTimeout(fixTinyTableOverflow, 260); }
    var initialWidth = tableHostWidth(), lastColsKey = colsKey(initialWidth);
    function syncResponsiveCols() {
      var width = tableHostWidth(), key = colsKey(width);
      if (key === lastColsKey) { scheduleOverflowFix(); return; }
      lastColsKey = key; table.reload('docTaskTable', { cols: responsiveCols(width) }); scheduleOverflowFix();
    }
    table.render({
      elem: '#docTaskTable',
      id: 'docTaskTable',
      data: queryTasks(),
      height: 560,
      page: { curr: 1, limit: 10, limits: [10] },
      text: { none: '没有匹配的创作任务' },
      cols: responsiveCols(initialWidth),
      done: function (res, curr, count) {
        lastCount = count;
        $('#docResultCount').text(count);
        updateRangeText(curr, count);
        syncBulkBar();
        scheduleOverflowFix();
      }
    });
    var resizeTimer = null;
    function queueSyncCols() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(syncResponsiveCols, 80);
    }
    if (window.ResizeObserver) {
      new ResizeObserver(queueSyncCols).observe(document.querySelector('.ad-crud-table'));
    } else {
      window.addEventListener('resize', queueSyncCols);
    }
    table.on('tool(docTaskTable)', function (obj) {
      var d = obj.data;
      if (obj.event === 'pause') return layer.msg('已暂停《' + d.title + '》的生成');
      if (obj.event === 'notify') return layer.msg('已提醒作者' + d.author + '确认大纲');
      if (obj.event === 'export') return layer.msg('《' + d.title + '》终稿已导出');
      if (obj.event === 'recheck') return layer.msg('已打开《' + d.title + '》的质检记录');
      if (obj.event === 'resume') return layer.msg('已恢复《' + d.title + '》的生成队列');
      if (obj.event === 'retry') return layer.msg(d.retryMessage || ('已重试《' + d.title + '》的生成'));
      if (obj.event === 'help') return layer.msg('已转交技术同学排查模型调用问题');
    });
    table.on('checkbox(docTaskTable)', function () { syncBulkBar(); });
    $('#docBulkPause').on('click', function () {
      var n = table.checkStatus('docTaskTable').data.length;
      if (!n) return;
      layer.msg('已批量暂停 ' + n + ' 个任务，进度已保留');
      reloadTable(currentPageNo);
    });
    $('#docBulkExport').on('click', function () {
      var n = table.checkStatus('docTaskTable').data.length;
      if (!n) return;
      layer.msg('已导出所选 ' + n + ' 个任务的数据');
      reloadTable(currentPageNo);
    });
    $('#docBulkClear').on('click', function () { reloadTable(currentPageNo); });
    var addrState = { keyword: '', province: '', city: '', address: '', bank: '', cycle: '' };
    fillSelect('addrProvince', uniqueValues(data.addresses, 'province'));
    fillSelect('addrCity', uniqueValues(data.addresses, 'city'));
    fillSelect('addrBank', uniqueValues(data.addresses, 'bank'));
    fillSelect('addrCycle', uniqueValues(data.addresses, 'cycle'));
    form.render('select');
    function queryAddresses() {
      var kw = String(addrState.keyword || '').trim().toLowerCase();
      var addr = String(addrState.address || '').trim().toLowerCase();
      return data.addresses.filter(function (r) {
        if (addrState.province && r.province !== addrState.province) return false;
        if (addrState.city && r.city !== addrState.city) return false;
        if (addrState.bank && r.bank !== addrState.bank) return false;
        if (addrState.cycle && r.cycle !== addrState.cycle) return false;
        if (kw && (r.contact + ' ' + r.phone + ' ' + r.email + ' ' + r.wechat).toLowerCase().indexOf(kw) < 0) return false;
        if (addr && (r.street + ' ' + r.community + ' ' + r.unit).toLowerCase().indexOf(addr) < 0) return false;
        return true;
      }).map(function (r) { return $.extend({}, r); });
    }
    function reloadAddresses(curr) {
      table.reload('fixedAddrTable', { data: queryAddresses(), page: { curr: curr || 1, limit: 10, limits: [10, 20] } });
    }
    function readAddrFilters() {
      addrState.keyword = $('#addrKeyword').val();
      addrState.province = $('#addrProvince').val();
      addrState.city = $('#addrCity').val();
      addrState.address = $('#addrAddress').val();
      addrState.bank = $('#addrBank').val();
      addrState.cycle = $('#addrCycle').val();
    }
    $('#addrKeyword, #addrAddress').on('input', function () { readAddrFilters(); reloadAddresses(1); });
    $('#addrKeyword, #addrAddress').on('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); readAddrFilters(); reloadAddresses(1); } });
    function bindAddrSelect(filter, key) {
      form.on('select(' + filter + ')', function (d) { addrState[key] = d.value; reloadAddresses(1); });
    }
    bindAddrSelect('addrProvince', 'province');
    bindAddrSelect('addrCity', 'city');
    bindAddrSelect('addrBank', 'bank');
    bindAddrSelect('addrCycle', 'cycle');
    $('#addrSearch').on('click', function () { readAddrFilters(); reloadAddresses(1); });
    $('#addrReset').on('click', function () {
      addrState = { keyword: '', province: '', city: '', address: '', bank: '', cycle: '' };
      $('#addrKeyword, #addrAddress').val('');
      $('#addrProvince, #addrCity, #addrBank, #addrCycle').val('');
      form.render('select');
      reloadAddresses(1);
      layer.msg('筛选条件已重置');
    });
    $('#addrExport').on('click', function () { layer.msg('合作方档案已导出为 CSV'); });
    $('#addrNew').on('click', function () { layer.msg('演示态：可接入 layer.open 表单弹窗新增合作方'); });
    var addrCols = [
      [
        { field: 'contact', title: '联系人', width: 96, rowspan: 2, fixed: 'left', templet: function (d) { return '<strong>' + esc(d.contact) + '</strong>'; } },
        { title: '联系方式', colspan: 3, align: 'center' },
        { title: '常用地址', colspan: 5, align: 'center' },
        { title: '结算信息', colspan: 3, align: 'center' },
        {
          title: '操作', width: 164, rowspan: 2, fixed: 'right', align: 'center',
          templet: function () {
            return '<button type="button" class="layui-btn layui-btn-primary layui-btn-xs" lay-event="view">查看</button>' +
              '<button type="button" class="layui-btn layui-btn-primary layui-btn-xs" lay-event="edit">编辑</button>';
          }
        }
      ],
      [
        { field: 'phone', title: '手机', width: 124 },
        { field: 'email', title: '邮箱', width: 176 },
        { field: 'wechat', title: '微信', width: 104 },
        { field: 'province', title: '省', width: 72 },
        { field: 'city', title: '市', width: 72 },
        { field: 'street', title: '街道', width: 120 },
        { field: 'community', title: '小区', width: 120 },
        { field: 'unit', title: '单元', width: 72 },
        { field: 'bank', title: '开户行', width: 110 },
        { field: 'account', title: '收款账号', width: 150 },
        { field: 'cycle', title: '结算周期', width: 88 }
      ]
    ];
    table.render({
      elem: '#fixedAddrTable',
      id: 'fixedAddrTable',
      data: queryAddresses(),
      height: 420,
      page: { curr: 1, limit: 10, limits: [10, 20] },
      text: { none: '没有匹配的合作方档案' },
      cols: addrCols
    });
    table.on('tool(fixedAddrTable)', function (obj) {
      var d = obj.data;
      if (obj.event === 'view') return layer.msg('查看「' + d.contact + '」的联系与结算档案');
      if (obj.event === 'edit') return layer.msg('演示态：可打开抽屉编辑「' + d.contact + '」的资料');
    });
  });
})();
