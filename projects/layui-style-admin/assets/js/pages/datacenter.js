/* 数据中心与图表文档页：迷你柱图、ECharts 周期切换与降级、堆叠条与汇总表。 */
(function () {
  var chartsJs = [
    "layui.use(['tabs', 'layer'], function () {",
    '  var $ = layui.$, tabs = layui.tabs, layer = layui.layer;',
    '  var reports = window.AdminData.reports;',
    '  var charts = [];',
    "  var RANGES = ['7', '30', '90'];",
    '',
    '  function mountChart(elId, renderFn) {',
    '    var el = document.getElementById(elId);',
    '    if (!el || !window.echarts) return; // 库缺失时不阻断 KPI 与表格',
    '    var inst = window.echarts.init(el);',
    '    charts.push({ inst: inst, render: function (range) { renderFn(inst, range); } });',
    "    window.addEventListener('resize', function () { inst.resize(); });",
    '  }',
    '',
    '  // 切换周期：全量 setOption(option, true) 避免残留系列',
    "  tabs.on('afterChange(dcRangeTabs)', function (info) {",
    '    var range = RANGES[info.index];',
    '    if (!range) return;',
    '    updateKpis(range);',
    '    charts.forEach(function (c) { c.render(range); });',
    "    layer.msg('报表已切换至近 ' + range + ' 天');",
    '  });',
    '});'
  ].join('\n');

  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'dc-charts': chartsJs,
      'dc-table-api': [
        '// 静态明细表常见写法：按接口返回数组渲染 tbody，再追加 tfoot 汇总行',
        'var rows = res.data.map(function (item) {',
        "  return '<tr><td>' + esc(item.name) + '</td><td class=\"ad-num\">' + esc(item.tasks) + '</td></tr>';",
        "}).join('');",
        "$('#dcNativeBody').html(rows);"
      ].join('\n')
    });
  }

  layui.use(['tabs', 'layer'], function () {
    var $ = layui.$, tabs = layui.tabs, layer = layui.layer;
    var data = window.AdminData, reports = data.reports;
    var RANGES = ['7', '30', '90'];
    var charts = [];

    function esc(value) {
      return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    // 1. 迷你 7 日柱图（末 3 根高亮）
    var bars = data.summary.dailyOutput.bars || [];
    $('#dcMiniBars').html(bars.map(function (v, idx) {
      var cls = idx >= bars.length - 3 ? 'ad-bar is-last' : 'ad-bar';
      return '<span class="' + cls + '" style="height:' + Math.max(8, Math.min(100, Number(v) || 0)) + '%"></span>';
    }).join(''));

    // 2. 堆叠消耗条与题材汇总表
    var stack = reports.consumption.stack || [];
    $('#dcStackBar').html(stack.map(function (s) {
      return '<span class="ad-meter-fill ad-meter-' + esc(s.tone) + '" style="width:' + (Number(s.pct) || 0) + '%" title="' + esc(s.name + ' ' + s.pct + '%') + '"></span>';
    }).join(''));

    $('#dcGenreBody').html((reports.genres || []).map(function (g) {
      var up = !!g.up;
      var rateTone = (Number(g.rate) || 0) >= 85 ? 'primary' : 'warning';
      return '<tr>' +
        '<td><div class="ad-table-title"><span class="ad-genre-mark">' + esc(g.mark) + '</span><span>' + esc(g.name) + '</span></div></td>' +
        '<td class="ad-num">' + esc(g.tasks) + '</td>' +
        '<td class="ad-num">' + esc(g.words) + '</td>' +
        '<td><div class="ad-progress-cell"><div class="ad-progress-meta"><span class="ad-num">' + esc(g.rateText) + '</span></div>' +
          '<div class="ad-meter" aria-hidden="true"><span class="ad-meter-fill ad-meter-' + rateTone + '" style="width:' + (Number(g.rate) || 0) + '%"></span></div></div></td>' +
        '<td class="ad-num">' + esc(g.cost) + '</td>' +
        '<td><span class="' + (up ? 'ad-trend-up' : 'ad-trend-down') + '">' + esc(g.trend) + '</span></td>' +
      '</tr>';
    }).join(''));

    var tot = reports.genreTotals;
    $('#dcGenreFoot').html(
      '<tr><td>' + esc(tot.name) + '</td>' +
      '<td class="ad-num">' + esc(tot.tasks) + '</td>' +
      '<td class="ad-num">' + esc(tot.words) + '</td>' +
      '<td class="ad-num">' + esc(tot.rateText) + '</td>' +
      '<td class="ad-num">' + esc(tot.cost) + '</td>' +
      '<td><span class="ad-trend-up">' + esc(tot.trend) + '</span></td></tr>'
    );

    // 3. 周期 KPI 与 ECharts 初始化
    var COST_NAMES = ['模型调用', '人工审校', '失败重试', '存储其他'];
    var COST_TONES = ['primary', 'sky', 'amber', 'violet'];
    function updateKpis(range) {
      var r = reports.ranges[range];
      $('#dcRangeLabel').text('当前统计：近 ' + range + ' 天');
      $('#dcTasks').text(r.tasks);
      $('#dcTrend').text(r.trend);
      $('#dcRate').text(r.rate);
      $('#dcRateTag').text(r.rateTag);
      $('#dcWords').text(r.words);
      $('#dcAvgWords').text(r.avgWords);
      $('#dcCostTotal').text('¥' + r.totalCost + '万');
      $('#dcDonutTotal').text('¥' + r.totalCost + '万');
      $('#dcModelShare').text(r.modelShare);
      var total = Number(r.totalCost) || 0;
      $('#dcCostLegend').html(COST_NAMES.map(function (name, idx) {
        var val = Number(r.costBreakdown[idx]) || 0;
        var pct = total ? Math.round(val / total * 100) + '%' : '0%';
        return '<div class="ad-legend-item"><span><i class="ad-legend-dot ad-legend-' + COST_TONES[idx] + '"></i>' + esc(name) + '</span><span class="ad-legend-pct ad-num">' + pct + '</span></div>';
      }).join(''));
    }

    function mountChart(elId, renderFn) {
      var el = document.getElementById(elId);
      if (!el || !window.echarts) return;
      var inst = window.echarts.init(el);
      charts.push({ inst: inst, render: function (range) { renderFn(inst, range); } });
      window.addEventListener('resize', function () { inst.resize(); });
    }

    function renderProduction(inst, range) {
      var r = reports.ranges[range];
      inst.setOption({
        grid: { left: 8, right: 8, top: 28, bottom: 4, containLabel: true },
        tooltip: { trigger: 'axis', backgroundColor: '#101828', borderWidth: 0, textStyle: { color: '#f8fafc' } },
        xAxis: { type: 'category', data: r.labels, axisLine: { lineStyle: { color: '#eaecf0' } }, axisTick: { show: false }, axisLabel: { color: '#667085', fontSize: 12 } },
        yAxis: [
          { type: 'value', name: '万字', nameTextStyle: { color: '#667085' }, splitLine: { lineStyle: { color: '#f2f4f7' } }, axisLabel: { color: '#667085' } },
          { type: 'value', name: '完成率', min: 70, max: 100, nameTextStyle: { color: '#667085' }, splitLine: { show: false }, axisLabel: { color: '#667085', formatter: '{value}%' } }
        ],
        series: [
          { name: '产出字数', type: 'bar', data: r.production, barMaxWidth: 18, itemStyle: { color: '#2563eb', borderRadius: [4, 4, 0, 0] } },
          { name: '整本完成率', type: 'line', yAxisIndex: 1, data: r.completion, smooth: true, symbolSize: 6, lineStyle: { color: '#f59e0b', width: 2.5 }, itemStyle: { color: '#f59e0b' } }
        ]
      }, true);
    }

    function renderCost(inst, range) {
      var r = reports.ranges[range];
      var colors = ['#2563eb', '#0ea5e9', '#f59e0b', '#7c3aed'];
      inst.setOption({
        tooltip: { trigger: 'item', backgroundColor: '#101828', borderWidth: 0, textStyle: { color: '#f8fafc' } },
        series: [{
          type: 'pie', radius: ['62%', '84%'], avoidLabelOverlap: false, label: { show: false },
          itemStyle: { borderColor: '#ffffff', borderWidth: 2 },
          data: COST_NAMES.map(function (name, i) { return { name: name, value: r.costBreakdown[i], itemStyle: { color: colors[i] } }; })
        }]
      }, true);
    }

    tabs.render({
      elem: '#dcRangeTabs',
      id: 'dcRangeTabs',
      className: 'ad-tabs-segmented',
      index: 1,
      header: [{ title: '近 7 天' }, { title: '近 30 天' }, { title: '近 90 天' }],
      body: [{ content: '' }, { content: '' }, { content: '' }]
    });

    mountChart('dcProductionChart', renderProduction);
    mountChart('dcCostChart', renderCost);

    function applyRange(range) {
      updateKpis(range);
      charts.forEach(function (c) { c.render(range); });
    }
    applyRange('30');

    tabs.on('afterChange(dcRangeTabs)', function (info) {
      var range = RANGES[info.index];
      if (!range) return;
      applyRange(range);
      layer.msg('统计周期已切换至近 ' + range + ' 天');
    });

    // 原生 layui-table 题材产能明细（静态 + tfoot 汇总）
    $('#dcNativeBody').html((reports.genres || []).map(function (g) {
      return '<tr><td>' + esc(g.name) + '</td><td class="ad-num">' + esc(g.tasks) + '</td><td class="ad-num">' + esc(g.words) +
        '</td><td class="ad-num">' + esc(g.rateText) + '</td><td class="ad-num">' + esc(g.time) + '</td><td class="ad-num">' + esc(g.cost) + '</td></tr>';
    }).join(''));
    var nt = reports.genreTotals;
    $('#dcNativeFoot').html('<tr><td>' + esc(nt.name) + '</td><td class="ad-num">' + esc(nt.tasks) + '</td><td class="ad-num">' + esc(nt.words) +
      '</td><td class="ad-num">' + esc(nt.rateText) + '</td><td class="ad-num">' + esc(nt.time) + '</td><td class="ad-num">' + esc(nt.cost) + '</td></tr>');
  });
})();
