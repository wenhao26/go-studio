/* 弹层、Tabs 与详情交互文档页：覆盖 Layui 官方 Layer 示例集合、白底弹层、异步按钮、Tabs/Dropdown 与时间线。 */
(function () {
  var playgroundJs = [
    "layui.use(['layer'], function () {",
    '  var layer = layui.layer;',
    '  layer.open({',
    "    type: 1, area: ['480px', '260px'], title: 'Hello layer',",
    '    shade: 0.4, shadeClose: true, maxmin: true,',
    "    content: '<div class=\"ad-card\">自定义页面层内容</div>'",
    '  });',
    '});'
  ].join('\n');
  var officialAllJs = [
    '// 1. 信息框：带图标 / 询问 / 轻提示 / 异步按钮 btnAsync',
    "layer.alert('带图标的成功提示', { icon: 1 });",
    "layer.confirm('确认执行该操作？', { icon: 3, title: '提示' }, function (i) { layer.close(i); });",
    "layer.msg('浅色微笑提示', { icon: 6 });",
    "layer.confirm('异步确认？', { btnAsync: true, btn: ['确定', '取消'] }, function (i, layero, that) {",
    '  var defer = layui.$.Deferred();',
    '  that.loading(true);',
    "  setTimeout(function () { layer.msg('处理完成'); defer.resolve(true); }, 900);",
    '  return defer.promise();',
    '});',
    '',
    '// 2. 加载层 / Tips / Tab / Prompt / Photos',
    'layer.load(1, { time: 3000 });',
    "layer.tips('吸附在上方', '#btn', { tips: [1, '#101828'] });",
    "layer.prompt({ formType: 2, title: '请输入备注' }, function (val, i) { layer.close(i); });",
    "layer.tab({ area: ['520px', '260px'], tab: [{ title: '标签一', content: '内容 1' }, { title: '标签二', content: '内容 2' }] });",
    '',
    '// 3. 边缘抽屉（offset + slideLeft / slideDown）与多窗口置顶',
    "layer.open({ type: 1, offset: 'r', anim: 'slideLeft', area: ['360px', '100%'], skin: 'ad-layer-drawer', shadeClose: true, content: '...' });",
    "layer.open({ type: 1, shade: false, maxmin: true, zIndex: layer.zIndex, success: function (o) { layer.setTop(o); } });"
  ].join('\n');
  var dialogsJs = [
    "layui.use(['layer'], function () {",
    '  var $ = layui.$, layer = layui.layer, dialogIndex = null;',
    "  $('#docBtnOpen').on('click', function () {",
    '    if (dialogIndex !== null) return;',
    "    var $content = $('<div class=\"ad-success\">...</div>');",
    '    dialogIndex = layer.open({',
    '      type: 1, title: false, closeBtn: 1, area: [\'420px\', \'auto\'], shadeClose: true,',
    "      skin: 'ad-layer ad-layer-flush', content: $content.prop('outerHTML'),",
    "      btn: ['再看看', '确认通过'], yes: function (i) { layer.close(i); }, end: function () { dialogIndex = null; }",
    '    });',
    '  });',
    '});'
  ].join('\n');
  var tabsDropdownJs = "dropdown.render({ elem: '#docDropdownBtn', data: [{ id: 'export', title: '导出 JSON' }], click: function (item) { layer.msg(item.title); } });";
  var timelineJs = "tabs.on('afterChange(docLogFilterTabs)', function (info) { renderTimeline(info.index === 1); });";
  var msgTypesJs = [
    "layui.use(['layer'], function () {",
    '  var layer = layui.layer;',
    "  layer.msg('这是一条普通消息');",
    "  layer.msg('这是一条提示消息', { icon: 0 });",
    "  layer.msg('这是一条成功消息', { icon: 1 });",
    "  layer.msg('这是一条失败消息', { icon: 2 });",
    "  layer.msg('这是一条询问消息', { icon: 3 });",
    "  layer.msg('这是一条锁定消息', { icon: 4 });",
    "  layer.msg('这是一条哭脸消息', { icon: 5 });",
    "  layer.msg('这是一条笑脸消息', { icon: 6 });",
    "  layer.msg('加载中...', { icon: 16, shade: 0.01 });",
    '});'
  ].join('\n');
  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'layer-playground': playgroundJs,
      'layer-official-all': officialAllJs,
      'layer-dialogs': dialogsJs,
      'layer-tabs-dropdown': tabsDropdownJs,
      'layer-timeline': timelineJs,
      'layer-msg-types': msgTypesJs
    });
  }
  layui.use(['layer', 'tabs', 'dropdown'], function () {
    var $ = layui.$, layer = layui.layer, tabs = layui.tabs, dropdown = layui.dropdown;
    var logs = (window.AdminData && window.AdminData.taskDetail && window.AdminData.taskDetail.logs) || [];
    var dialogIndex = null, busy = false, done = false;
    function esc(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function svgPhoto(title, bg, fg) {
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">' +
        '<rect width="640" height="360" fill="' + bg + '"/>' +
        '<rect x="36" y="36" width="568" height="288" rx="12" fill="none" stroke="' + fg + '" stroke-opacity="0.28" stroke-width="2"/>' +
        '<text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="28" font-weight="600" fill="' + fg + '">' + title + '</text>' +
      '</svg>';
      return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
    }
    function openPos(offset, label) {
      layer.open({
        type: 1, offset: offset, id: 'docLayerPos-' + offset, title: '位置：' + label,
        area: ['260px', '140px'], shade: 0.15, shadeClose: true,
        content: '<div class="ad-card">offset: "' + esc(offset) + '"</div>',
        btn: ['关闭'], btnAlign: 'c', yes: function (i) { layer.close(i); }
      });
    }
    function openDrawer(offset, anim, area, label) {
      var content = '<div class="ad-card"><p class="ad-card-desc">从边缘滑出的抽屉页面层（anim: "' + esc(anim) + '"）。</p></div>';
      if (document.body.classList.contains('ad-embed') && window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ad:drawer', offset: offset, title: label, content: content }, '*');
        return;
      }
      layer.open({
        type: 1, title: label, offset: offset, anim: anim, area: area, skin: 'ad-layer-drawer',
        shade: 0.25, shadeClose: true,
        content: content
      });
    }
    $('#docLayerRun').on('click', function () {
      var code = $.trim($('#docLayerCode').val());
      if (!code) return layer.msg('请输入测试代码');
      try { (new Function('layer', code))(layer); } catch (err) {
        layer.alert('运行出错：' + esc(err && err.message ? err.message : err), { icon: 2, title: '脚本错误' });
      }
    });
    var officialActions = {
      'type-alert': function () { layer.alert('这是一个 Alert 信息框（type: 0）'); },
      'type-confirm': function () { layer.confirm('这是一个 Confirm 询问框？', { icon: 3 }, function (i) { layer.close(i); layer.msg('已点击确定'); }); },
      'type-msg': function () { layer.msg('这是一个 Msg 轻提示'); },
      'type-page': function () { layer.open({ type: 1, area: ['420px', '220px'], title: 'Page 页面层', shadeClose: true, content: '<div class="ad-card">可传入任意文本、HTML 或捕获节点。</div>' }); },
      'type-iframe': function () { layer.open({ type: 2, title: 'Iframe 层（布局与壳层页）', area: ['720px', '420px'], maxmin: true, shadeClose: true, content: 'layout.html' }); },
      'type-load': function () { layer.load(1, { time: 3000 }); },
      'type-tips': function (el) { layer.tips('这是一个 Tips 贴士层', el, { tips: 1 }); },
      'type-prompt': function () { layer.prompt({ title: '请输入口令' }, function (val, i) { layer.close(i); layer.msg('你输入了：' + esc(val)); }); },
      'type-photos': function () {
        layer.photos({ photos: { title: '本地离线相册演示', id: 1, start: 0, data: [
          { alt: 'Cobalt Console 概览卡片', pid: 101, src: svgPhoto('Cobalt Console · 页面层示例 1', '#eff6ff', '#1d4ed8') },
          { alt: '数据中心双图排版', pid: 102, src: svgPhoto('数据中心双图排版 · 示例 2', '#f8fafc', '#101828') }
        ] } });
      },
      'dlg-icon': function () { layer.alert('开启图标的提示信息', { icon: 1, title: '操作成功' }); },
      'dlg-confirm': function () { layer.confirm('确定继续执行当前流程吗？', { icon: 3, title: '询问确认' }, function (i) { layer.close(i); layer.msg('已确认'); }); },
      'dlg-dark': function () { layer.msg('默认深色提示框'); },
      'dlg-light': function () { layer.msg('带 icon 的浅底提示框', { icon: 6 }); },
      'dlg-btns': function () {
        layer.open({ title: '多按钮回调', content: '支持任意数量按钮并分别响应回调。', btn: ['按钮 1', '按钮 2', '按钮 3'],
          yes: function (i) { layer.close(i); layer.msg('触发按钮 1'); },
          btn2: function () { layer.msg('触发按钮 2（不关闭）'); return false; },
          btn3: function () { layer.msg('触发按钮 3（不关闭）'); return false; }
        });
      },
      'dlg-async': function () {
        layer.confirm('点击确定后将异步等待 900ms 再关闭弹层？', { btnAsync: true, title: '异步按钮（btnAsync）', btn: ['确定执行', '取消'] }, function (i, layero, that) {
          var defer = $.Deferred();
          that.loading(true);
          setTimeout(function () { layer.msg('异步处理完成'); defer.resolve(true); }, 900);
          return defer.promise();
        });
      },
      'dlg-countdown': function () {
        layer.alert('该窗口将在 3 秒后自动关闭。', { time: 3000, title: '关闭倒计时',
          success: function (layero, index) {
            var left = 3, timer = setInterval(function () {
              left -= 1;
              if (left <= 0) return clearInterval(timer);
              layer.title('关闭倒计时（' + left + 's）', index);
            }, 1000);
          }
        });
      },
      'page-basic': function () { layer.open({ type: 1, area: ['440px', '220px'], title: '普通页面层', shadeClose: true, content: '<div class="ad-card">这是 type: 1 页面层，可同时存在多个。</div>' }); },
      'page-capture': function () {
        var $cap = $('#docLayerCaptureBox');
        if (!$cap.length) {
          $cap = $('<div id="docLayerCaptureBox" class="ad-card" hidden><strong>捕获层演示</strong><p class="ad-card-desc">该节点挂载在 body 下，弹层关闭后自动恢复隐藏。</p></div>').appendTo(document.body);
        }
        $cap.prop('hidden', false);
        layer.open({ type: 1, title: '捕获页面元素', area: ['380px', 'auto'], shadeClose: true, content: $cap, end: function () { $cap.prop('hidden', true); } });
      },
      'page-notitle': function () { layer.open({ type: 1, title: false, closeBtn: 1, area: ['380px', '180px'], shadeClose: true, content: '<div class="ad-card">剔除默认标题栏（title: false），点击遮罩或右上角关闭。</div>' }); },
      'page-drag': function () { layer.open({ type: 1, title: false, area: ['380px', '180px'], shadeClose: true, move: '.ad-drag-handle', content: '<div class="ad-card"><div class="ad-drag-handle"><strong>按住此处可拖拽弹层</strong></div><p class="ad-card-desc">通过 move 选择器绑定自定义拖拽区域。</p></div>' }); },
      'iframe-basic': function () { layer.open({ type: 2, title: 'Iframe 页面层', area: ['720px', '420px'], maxmin: true, shadeClose: true, content: 'navigation.html' }); },
      'iframe-noscroll': function () { layer.open({ type: 2, title: '禁止 Iframe 滚动条', area: ['520px', '320px'], shadeClose: true, content: ['layout.html', 'no'] }); },
      'tips-color': function (el) { layer.tips('自定义深色背景', el, { tips: [1, '#101828'] }); },
      'tips-more': function (el) { layer.tips('允许同时存在多个 Tips（tipsMore: true）', el, { tips: 1, tipsMore: true }); },
      'other-tab': function () { layer.tab({ area: ['520px', '260px'], shadeClose: true, tab: [{ title: 'TAB 1', content: '<div class="ad-card">标签一</div>' }, { title: 'TAB 2', content: '<div class="ad-card">标签二</div>' }, { title: 'TAB 3', content: '<div class="ad-card">标签三</div>' }] }); },
      'other-prompt-text': function () { layer.prompt({ formType: 0, title: '单行文本输入' }, function (v, i) { layer.close(i); layer.msg('输入值：' + esc(v)); }); },
      'other-prompt-pwd': function () { layer.prompt({ formType: 1, title: '密令输入' }, function (v, i) { layer.close(i); layer.msg('已接收密令（长度 ' + v.length + '）'); }); },
      'other-prompt-area': function () { layer.prompt({ formType: 2, value: '初始多行文本', title: '多行文本输入', area: ['460px', '180px'] }, function (v, i) { layer.close(i); layer.msg('已保存 ' + v.length + ' 字'); }); },
      'other-photos': function () { officialActions['type-photos'](); },
      'skin-molv': function () { layer.alert('墨绿主题（skin: "layui-layer-molv"）', { skin: 'layui-layer-molv', closeBtn: 1 }); },
      'skin-lan': function () { layer.alert('深蓝主题（skin: "layui-layer-lan"）', { skin: 'layui-layer-lan', closeBtn: 1, anim: 4 }); },
      'skin-win10': function () { layer.open({ type: 1, skin: 'layui-layer-win10', title: 'Win10 风格页面层', area: ['420px', '220px'], shade: 0.01, maxmin: true, content: '<div class="ad-card">Windows 10 风格窗口。</div>' }); },
      'more-full': function () { var idx = layer.open({ type: 1, title: '最大化窗口', maxmin: true, content: '<div class="ad-card">打开后立即调用 layer.full(idx)。</div>' }); layer.full(idx); },
      'more-shade': function () { layer.open({ type: 1, title: '自定义遮罩', area: ['380px', '180px'], shade: [0.45, '#1e293b'], shadeClose: true, content: '<div class="ad-card">shade: [0.45, "#1e293b"]</div>' }); },
      'more-top': function () {
        layer.open({
          type: 1, title: '置顶窗口（可多次点击叠加）', area: ['360px', '200px'], shade: false, maxmin: true,
          offset: [Math.round(80 + Math.random() * 140) + 'px', Math.round(120 + Math.random() * 220) + 'px'],
          content: '<div class="ad-card">点击窗体可自动置顶（layer.setTop）。</div>',
          zIndex: layer.zIndex, success: function (layero) { layer.setTop(layero); }
        });
      },
      'msg-normal': function () { layer.msg('这是一条普通消息'); },
      'msg-0': function () { layer.msg('这是一条提示消息', { icon: 0 }); },
      'msg-1': function () { layer.msg('这是一条成功消息', { icon: 1 }); },
      'msg-2': function () { layer.msg('这是一条失败消息', { icon: 2 }); },
      'msg-3': function () { layer.msg('这是一条询问消息', { icon: 3 }); },
      'msg-4': function () { layer.msg('这是一条锁定消息', { icon: 4 }); },
      'msg-5': function () { layer.msg('这是一条哭脸消息', { icon: 5 }); },
      'msg-6': function () { layer.msg('这是一条笑脸消息', { icon: 6 }); },
      'msg-16': function () { layer.msg('加载中...', { icon: 16, shade: 0.01 }); },
      'close-all': function () {
        if (document.body.classList.contains('ad-embed') && window.parent && window.parent !== window) {
          window.parent.postMessage({ type: 'ad:layer-close-all' }, '*');
        }
        layer.closeAll();
      }
    };
    var posMap = { t: '上边缘', r: '右边缘', b: '下边缘', l: '左边缘', rt: '右上角', rb: '右下角', lt: '左上角', lb: '左下角', auto: '居中' };
    var drawerMap = {
      t: ['slideDown', ['100%', '220px'], '顶部抽屉'],
      r: ['slideLeft', ['360px', '100%'], '右侧抽屉'],
      b: ['slideUp', ['100%', '220px'], '底部抽屉'],
      l: ['slideRight', ['360px', '100%'], '左侧抽屉']
    };
    var tipsMap = { top: [1, '上方'], right: [2, '右侧'], bottom: [3, '下方'], left: [4, '左侧'] };
    $(document).on('click', '[data-layer-act]', function () {
      var act = $(this).attr('data-layer-act') || '';
      if (officialActions[act]) return officialActions[act](this);
      if (act.indexOf('load-') === 0) return layer.load(Number(act.slice(5)), { time: 3000 });
      if (act.indexOf('tips-') === 0 && tipsMap[act.slice(5)]) {
        var tp = tipsMap[act.slice(5)];
        return layer.tips('吸附在' + tp[1] + '（tips: ' + tp[0] + '）', this, { tips: tp[0] });
      }
      if (act.indexOf('pos-') === 0 && posMap[act.slice(4)]) return openPos(act.slice(4), posMap[act.slice(4)]);
      if (act.indexOf('drawer-') === 0 && drawerMap[act.slice(7)]) {
        var d = drawerMap[act.slice(7)];
        return openDrawer(act.slice(7), d[0], d[1], d[2]);
      }
    });
    $('#docBtnMsg').on('click', function () { layer.msg('筛选条件已重置（约 2 秒后自动消失）'); });
    $('#docBtnConfirm').on('click', function () {
      layer.confirm('确认将《第七次日落》整本大纲退回重写？作者需补充设定后重新提交。', {
        title: '退回整本大纲', btn: ['再看看', '确认退回'], icon: 3
      }, function (index) {
        layer.close(index);
        layer.msg('整本大纲已退回作者补充设定');
      });
    });
    $('#docBtnOpen').on('click', function () {
      if (dialogIndex !== null) return;
      var $content = $(
        '<div class="ad-success">' +
          '<div class="ad-success-icon"><i class="layui-icon layui-icon-ok-circle" aria-hidden="true"></i></div>' +
          '<h3></h3><p class="ad-success-desc"></p>' +
          '<dl class="ad-desc-list"><div><dt>任务编号</dt><dd class="ad-mono">NOV-20261029-046</dd></div><div><dt>预计消耗</dt><dd class="ad-num">¥ 57.60</dd></div></dl>' +
        '</div>'
      );
      $content.find('h3').text('确认通过整本大纲？');
      $content.find('.ad-success-desc').text('白底弹层不带深色头部，主按钮在右，适合任务创建与审核确认场景。');
      dialogIndex = layer.open({
        type: 1, title: false, closeBtn: 1, area: ['420px', 'auto'], shadeClose: true,
        skin: 'ad-layer ad-layer-flush', content: $content.prop('outerHTML'),
        btn: ['再看看', '确认通过'],
        yes: function (index) { layer.close(index); },
        btn2: function (index) { layer.close(index); layer.msg('操作已确认'); return false; },
        end: function () { dialogIndex = null; }
      });
    });
    $('#docBtnAsync').on('click', function () {
      if (busy || done) return;
      busy = true;
      var $btn = $(this);
      $btn.prop('disabled', true).html('<i class="layui-icon layui-icon-loading ad-spin" aria-hidden="true"></i> 质检中…');
      setTimeout(function () {
        busy = false;
        done = true;
        $btn.addClass('is-done').text('已通过');
        layer.msg('第 23 章重新质检完成，当前质量分 89');
      }, 900);
    });
    $('#docBtnAsyncReset').on('click', function () {
      busy = false;
      done = false;
      $('#docBtnAsync').removeClass('is-done').prop('disabled', false).text('异步质检（900ms 防连点）');
      layer.msg('已重置异步按钮');
    });
    dropdown.render({ elem: '#docDropdownBtn',
      data: [{ id: 'export', title: '导出 JSON 配置' }, { id: 'copy', title: '另存为新模板' }, { type: '-' }, { id: 'archive', title: '归档任务' }],
      click: function (item) { layer.msg('已执行下拉操作：' + (item.title || '')); }
    });
    function renderTimeline(onlyAlert) {
      var list = onlyAlert ? logs.filter(function (l) { return l.level === 'warn' || l.level === 'error'; }) : logs.slice(0, 5);
      $('#docTimelineList').html(list.map(function (l) {
        return '<li class="layui-timeline-item' + (l.current ? ' is-current' : '') + '" data-level="' + esc(l.level) + '">' +
          '<i class="layui-timeline-axis"></i><div class="layui-timeline-content layui-text">' +
          '<div class="ad-log-time">' + esc(l.time) + '</div><h4 class="ad-log-title">' + esc(l.title) + '</h4><p class="ad-log-desc">' + esc(l.desc) + '</p></div></li>';
      }).join(''));
    }
    tabs.render({ elem: '#docLogFilterTabs', id: 'docLogFilterTabs', className: 'ad-tabs-segmented', header: [{ title: '全部记录' }, { title: '仅异常' }], body: [{ content: '' }, { content: '' }] });
    renderTimeline(false);
    tabs.on('afterChange(docLogFilterTabs)', function (info) { renderTimeline(info.index === 1); });
  });
})();
