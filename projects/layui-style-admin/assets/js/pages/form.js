/* 表单与校验合集文档页：控件联动、动态成员、无障碍错误摘要与白底成功弹层。 */
(function () {
  var basicJs = [
    "layui.use(['form', 'layer', 'laydate'], function () {",
    '  var $ = layui.$, form = layui.form, layer = layui.layer, laydate = layui.laydate;',
    "  form.on('select(demoChannel)', function (d) { layer.msg('已选择：' + d.value); });",
    "  form.on('switch(demoBasicSwitch)', function (d) { layer.msg(d.elem.checked ? '已开启' : '已关闭'); });",
    '  // 日期选择（单个 / 范围）',
    "  laydate.render({ elem: '#demoDate', type: 'date', trigger: 'click' });",
    "  laydate.render({ elem: '#demoDateRange', type: 'date', range: true, trigger: 'click' });",
    '  // 多选下拉：用 lay-ignore checkbox 面板 + 按钮摘要实现',
    "  $('#demoMultiTrigger').on('click', function () {",
    "    var panel = $('#demoMultiPanel');",
    "    panel.prop('hidden', !panel.prop('hidden'));",
    "    $(this).attr('aria-expanded', String(!panel.prop('hidden')));",
    '  });',
    "  $('#demoMultiPanel').on('change', 'input', function () {",
    "    var picked = $('#demoMultiPanel input:checked').map(function () { return this.value; }).get();",
    "    $('#demoMultiValue').text(picked.length ? '已选 ' + picked.length + ' 项：' + picked.join('、') : '请选择');",
    '  });',
    '});'
  ].join('\n');
  var controlsJs = [
    "layui.use(['form', 'layer'], function () {",
    '  var $ = layui.$, form = layui.form, layer = layui.layer;',
    '',
    "  form.on('select(demoPublishChannel)', function (d) { layer.msg('已切换渠道：' + d.value); });",
    "  form.on('switch(demoAutoFix)', function (d) { layer.msg(d.elem.checked ? '已开启自动修订' : '已关闭自动修订'); });",
    '',
    '  // 策略单选卡片同步 .is-checked',
    "  $('input[name=\"demoPolicy\"]').on('change', function () {",
    "    $('input[name=\"demoPolicy\"]').each(function () {",
    "      $(this).closest('.ad-choice-block').toggleClass('is-checked', this.checked);",
    '    });',
    '  });',
    '',
    '  // 数字边界归一化',
    "  $('#demoRangeNum').on('blur', function () {",
    '    var n = Math.round(Number(this.value));',
    '    if (isNaN(n) || n < 10) n = isNaN(n) ? 60 : 10;',
    '    if (n > 120) n = 120;',
    '    this.value = n;',
    '  });',
    '});'
  ].join('\n');
  var validationJs = [
    'function validateForm() {',
    '  var errors = [];',
    "  var title = $.trim($('#docTitle').val());",
    "  var brief = $.trim($('#docBrief').val());",
    "  if (!title) errors.push({ name: 'docTitle', label: '项目名称', message: '请输入项目名称' });",
    "  if (!brief) errors.push({ name: 'docBrief', label: '核心说明', message: '请输入核心说明' });",
    '  renderErrors(errors); // 设置 aria-invalid 并 focus #docFormErrors',
    '  return !errors.length;',
    '}',
    '',
    '// 校验通过后打开白底成功弹层（skin + outerHTML 字符串 + 单例锁）',
    'layer.open({',
    '  type: 1, title: false, closeBtn: 1, area: [\'400px\', \'auto\'], shadeClose: true,',
    "  skin: 'ad-layer ad-layer-flush', content: $content.prop('outerHTML'),",
    "  btn: ['关闭'], yes: function (i) { layer.close(i); }",
    '});'
  ].join('\n');
  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'form-basic': basicJs,
      'form-controls': controlsJs,
      'form-validation': validationJs
    });
  }
  layui.use(['form', 'layer', 'laydate'], function () {
    var $ = layui.$, form = layui.form, layer = layui.layer, laydate = layui.laydate;
    var dialogIndex = null;
    var memberCount = 0;
    function esc(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function formatTitle(raw) {
      var t = String(raw || '').trim();
      if (!t) return '《未命名项目》';
      return (t.charAt(0) === '《' && t.charAt(t.length - 1) === '》') ? t : ('《' + t + '》');
    }
    form.on('switch(demoBasicSwitch)', function (d) { layer.msg(d.elem.checked ? '已开启自动修订' : '已关闭自动修订'); });
    form.on('select(demoChannel)', function (d) { layer.msg('已切换渠道：' + d.value); });
    form.on('select(demoPublishChannel)', function (d) { layer.msg('已切换发布渠道：' + d.value); });
    // 日期选择：单个日期与日期范围
    laydate.render({ elem: '#demoDate', type: 'date', trigger: 'click' });
    laydate.render({ elem: '#demoDateRange', type: 'date', range: true, trigger: 'click' });
    // 多选下拉：搜索过滤 + 全选当前可见项 + 实时摘要，点击外部或 ESC 关闭
    function multiOptions() { return $('#demoMultiOptions .ad-multi-option'); }
    function visibleOptions() { return multiOptions().filter(function () { return !this.hidden; }); }
    function syncMulti() {
      var $all = multiOptions().find('input');
      var $picked = $all.filter(':checked');
      var names = $picked.map(function () { return this.value; }).get();
      var text = !names.length ? '请选择题材' : (names.length > 2 ? '已选 ' + names.length + ' 项：' + names.slice(0, 2).join('、') + ' 等' : '已选 ' + names.length + ' 项：' + names.join('、'));
      $('#demoMultiValue').text(text);
      $('#demoMultiCount').text(names.length + ' / ' + $all.length);
      var $vis = visibleOptions().find('input');
      var checkedVis = $vis.filter(':checked').length;
      var allEl = document.getElementById('demoMultiAll');
      allEl.checked = $vis.length > 0 && checkedVis === $vis.length;
      allEl.indeterminate = checkedVis > 0 && checkedVis < $vis.length;
    }
    function resetMultiSearch() {
      $('#demoMultiSearch').val('');
      multiOptions().prop('hidden', false);
      $('#demoMultiEmpty').prop('hidden', true);
      syncMulti();
    }
    syncMulti();
    $('#demoMultiTrigger').on('click', function (e) {
      e.stopPropagation();
      var $panel = $('#demoMultiPanel');
      var open = $panel.prop('hidden');
      $panel.prop('hidden', !open);
      $(this).attr('aria-expanded', String(open));
      if (open) {
        resetMultiSearch();
        $('#demoMultiSearch').trigger('focus');
      }
    });
    $('#demoMultiPanel').on('click', function (e) { e.stopPropagation(); });
    $('#demoMultiPanel').on('change', '#demoMultiOptions input', syncMulti);
    $('#demoMultiAll').on('change', function () {
      var checked = this.checked;
      visibleOptions().find('input').prop('checked', checked);
      syncMulti();
    });
    $('#demoMultiSearch').on('input', function () {
      var kw = String(this.value || '').trim().toLowerCase();
      var visible = 0;
      multiOptions().each(function () {
        var label = (this.getAttribute('data-label') || '').toLowerCase();
        var match = !kw || label.indexOf(kw) >= 0;
        this.hidden = !match;
        if (match) visible += 1;
      });
      $('#demoMultiEmpty').prop('hidden', visible > 0);
      syncMulti();
    });
    $('#demoMultiSearch').on('keydown', function (e) {
      if (e.key === 'Enter') e.preventDefault();
      if (e.key === 'Escape' || e.keyCode === 27) {
        $('#demoMultiPanel').prop('hidden', true);
        $('#demoMultiTrigger').attr('aria-expanded', 'false').trigger('focus');
      }
    });
    $(document).on('click', function () {
      if (!$('#demoMultiPanel').prop('hidden')) {
        $('#demoMultiPanel').prop('hidden', true);
        $('#demoMultiTrigger').attr('aria-expanded', 'false');
      }
    });
    $(document).on('keydown', function (e) {
      if ((e.key === 'Escape' || e.keyCode === 27) && !$('#demoMultiPanel').prop('hidden')) {
        $('#demoMultiPanel').prop('hidden', true);
        $('#demoMultiTrigger').attr('aria-expanded', 'false').trigger('focus');
      }
    });
    form.on('switch(demoAutoFix)', function (d) { layer.msg(d.elem.checked ? '已开启异常自动修订' : '已关闭异常自动修订'); });
    $('input[name="demoPolicy"]').on('change', function () {
      $('input[name="demoPolicy"]').each(function () {
        $(this).closest('.ad-choice-block').toggleClass('is-checked', this.checked);
      });
    });
    $('#demoRangeNum').on('blur', function () {
      var raw = String(this.value || '').trim();
      var n = raw ? Math.round(Number(raw)) : NaN;
      if (isNaN(n)) n = 60;
      if (n < 10) n = 10;
      if (n > 120) n = 120;
      this.value = String(n);
    });
    function addMember(initial, name, role) {
      memberCount += 1;
      var $card = $('<article class="ad-character"></article>');
      $card.html(
        '<span class="ad-avatar ad-avatar-primary">' + esc(initial) + '</span>' +
        '<div class="ad-character-main"><div class="ad-character-name">' + esc(name) + '</div><p class="ad-character-desc">' + esc(role) + '</p></div>'
      );
      $('#docMemberGrid').append($card);
      $('#docSumMembers').text(memberCount + ' 人');
    }
    addMember('顾', '顾砚秋', '主策划 · 负责世界观设定');
    $('#docAddMember').on('click', function () {
      addMember('新', '协作成员 ' + (memberCount + 1), '审校 · 负责一致性检查');
      layer.msg('已添加协作成员');
    });
    function syncSummary() {
      var briefLen = String($('#docBrief').val() || '').length;
      $('#docBriefCount').text(briefLen);
      $('#docSumTitle').text(formatTitle($('#docTitle').val()));
      $('#docSumOwner').text('负责人：' + ($('#docOwner').val() || '沈砚'));
      $('#docSumLen').text(briefLen + ' / 120');
    }
    function setFieldError(name, msg) {
      var $field = $('[data-field="' + name + '"]');
      var $err = $('#err-' + name);
      var $input = $('#' + name);
      $field.toggleClass('is-error', !!msg);
      $err.text(msg || '').prop('hidden', !msg);
      if (msg) {
        $input.attr('aria-invalid', 'true').attr('aria-describedby', 'err-' + name);
      } else {
        $input.removeAttr('aria-invalid').removeAttr('aria-describedby');
      }
    }
    function renderErrors(errors) {
      var $box = $('#docFormErrors');
      if (!errors.length) {
        $box.prop('hidden', true).empty();
        return;
      }
      var $title = $('<strong>').text('请修正以下 ' + errors.length + ' 项后再提交：');
      var $list = $('<ul>');
      errors.forEach(function (err) {
        var $li = $('<li>');
        var $a = $('<a>').attr('href', '#' + err.name).attr('data-target', err.name)
          .text(err.label + '：' + err.message);
        $li.append($a);
        $list.append($li);
      });
      $box.empty().append($title).append($list).prop('hidden', false);
      $box[0].focus();
    }
    function validateAll() {
      var errors = [];
      var title = String($('#docTitle').val() || '').trim();
      var brief = String($('#docBrief').val() || '').trim();
      setFieldError('docTitle', title ? '' : '请输入项目名称');
      if (!title) errors.push({ name: 'docTitle', label: '项目名称', message: '请输入项目名称' });
      setFieldError('docBrief', brief ? '' : '请输入核心说明');
      if (!brief) errors.push({ name: 'docBrief', label: '核心说明', message: '请输入核心说明' });
      renderErrors(errors);
      return !errors.length;
    }
    $('#docFormErrors').on('click', 'a', function (e) {
      e.preventDefault();
      var target = document.getElementById($(this).attr('data-target'));
      if (target) target.focus();
    });
    $('#docTitle, #docBrief').on('input', function () {
      syncSummary();
      if (String(this.value || '').trim()) setFieldError(this.id, '');
    });
    form.on('select(docOwner)', syncSummary);
    $('#docFillSample').on('click', function () {
      $('#docTitle').val('灯影照夜行');
      $('#docBrief').val('以纯静态 Layui 中台组件组合为核心，展示实时字数统计、错误摘要定位与防重复提交弹层。');
      setFieldError('docTitle', '');
      setFieldError('docBrief', '');
      renderErrors([]);
      syncSummary();
      layer.msg('已填入示例内容');
    });
    $('#docValidSubmit').on('click', function () {
      if (!validateAll() || dialogIndex !== null) return;
      var $content = $(
        '<div class="ad-success">' +
          '<div class="ad-success-icon"><i class="layui-icon layui-icon-ok-circle" aria-hidden="true"></i></div>' +
          '<h3></h3><p class="ad-success-desc"></p>' +
          '<dl class="ad-desc-list"><div><dt>项目名称</dt><dd data-k="title"></dd></div><div><dt>负责人</dt><dd data-k="owner"></dd></div></dl>' +
        '</div>'
      );
      $content.find('h3').text('表单校验通过');
      $content.find('.ad-success-desc').text('所有必填字段与字数校验均已通过，可接入真实提交接口。');
      $content.find('[data-k="title"]').text(formatTitle($('#docTitle').val()));
      $content.find('[data-k="owner"]').text($('#docOwner').val() || '沈砚');
      dialogIndex = layer.open({
        type: 1, title: false, closeBtn: 1, area: ['400px', 'auto'], shadeClose: true,
        skin: 'ad-layer ad-layer-flush',
        content: $content.prop('outerHTML'),
        btn: ['关闭弹层'],
        yes: function (index) { layer.close(index); },
        end: function () { dialogIndex = null; }
      });
    });
    syncSummary();
  });
})();
