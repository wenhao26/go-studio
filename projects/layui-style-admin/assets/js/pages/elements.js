/* 基础元素与排版文档页：初始化进度条宽度、Layui progress 与代码片段。 */
(function () {
  var meterEls = document.querySelectorAll('.ad-meter-fill[data-pct]');
  for (var i = 0; i < meterEls.length; i++) {
    meterEls[i].style.width = (Number(meterEls[i].getAttribute('data-pct')) || 0) + '%';
  }

  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'elem-kpi-progress': [
        "layui.use(['element'], function () {",
        '  var element = layui.element;',
        "  element.render('progress');",
        "  // 动态更新细进度条：document.querySelector('.ad-meter-fill').style.width = '82%';",
        '});'
      ].join('\n')
    });
  }

  layui.use(['element'], function () {
    var element = layui.element;
    element.render('progress');
  });
})();
