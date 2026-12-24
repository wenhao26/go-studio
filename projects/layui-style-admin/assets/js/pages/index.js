/* 快速开始文档页：注册页面骨架代码片段。 */
(function () {
  var skeletonHtml = [
    '<!DOCTYPE html>',
    '<html lang="zh-CN">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    '  <title>新页面</title>',
    '  <link rel="stylesheet" href="assets/vendor/layui/css/layui.css">',
    '  <link rel="stylesheet" href="assets/css/admin.css">',
    '</head>',
    '<body class="ad-app" data-page="your-page-key">',
    '  <div class="layui-layout layui-layout-admin">',
    '    <div class="layui-body">',
    '      <main class="ad-main">',
    '        <div class="ad-container">',
    '          <!-- 页面内容 -->',
    '        </div>',
    '      </main>',
    '    </div>',
    '  </div>',
    '  <script src="assets/vendor/layui/layui.js"><\/script>',
    '  <script src="assets/js/config.js"><\/script>',
    '  <script src="assets/js/data.js"><\/script>',
    '  <script src="assets/js/app.js"><\/script>',
    '  <script src="assets/js/pages/your-page.js"><\/script>',
    '</body>',
    '</html>'
  ].join('\n');

  var skeletonJs = [
    '(function () {',
    "  layui.use(['form', 'table', 'layer'], function () {",
    '    var $ = layui.$, layer = layui.layer;',
    '    // 组合组件示例代码',
    '  });',
    '})();'
  ].join('\n');

  if (window.DocsKit) {
    window.DocsKit.registerJs({
      'page-skeleton': { html: skeletonHtml, js: skeletonJs }
    });
  }
})();
