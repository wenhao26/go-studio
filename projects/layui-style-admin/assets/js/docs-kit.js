/* 文档示例交互工具：在 Layui 渲染前捕获纯净 HTML，提供预览/HTML/JS 切换与一键复制。 */
window.DocsKit = (function () {
  var snippets = {};

  function dedent(raw) {
    var lines = String(raw || '').replace(/^\n+|\s+$/g, '').split('\n');
    var minIndent = Infinity;
    lines.forEach(function (line) {
      if (!line.trim()) return;
      var m = line.match(/^[ \t]*/);
      if (m && m[0].length < minIndent) minIndent = m[0].length;
    });
    if (!isFinite(minIndent) || minIndent <= 0) return lines.join('\n');
    return lines.map(function (line) { return line.slice(minIndent); }).join('\n');
  }

  function copyText(text, onSuccess) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onSuccess, function () { fallbackCopy(text, onSuccess); });
      return;
    }
    fallbackCopy(text, onSuccess);
  }

  function fallbackCopy(text, onSuccess) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      if (onSuccess) onSuccess();
    } finally {
      document.body.removeChild(ta);
    }
  }

  function makeEl(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function initBox(box) {
    var id = box.getAttribute('data-demo');
    var title = box.getAttribute('data-title') || '示例';
    var stage = box.querySelector('.ad-demo-stage, .ad-demo-stage-muted');
    var sub = box.querySelector('.ad-demo-title');
    if (!id && !title) return;

    var rawHtml = box.getAttribute('data-html-source');
    var htmlCode = rawHtml != null ? dedent(rawHtml) : (stage ? dedent(stage.innerHTML) : '');
    snippets[id] = snippets[id] || { html: htmlCode, js: '' };
    if (!snippets[id].html) snippets[id].html = htmlCode;
    if (!stage) return; // 仅代码块：无需切换条与预览

    var bar = makeEl('div', 'ad-demo-bar');
    var meta = makeEl('div', 'ad-demo-meta');
    if (sub) {
      meta = sub;
    } else {
      meta.appendChild(makeEl('span', 'ad-demo-title', title));
    }
    var tags = (box.getAttribute('data-tags') || '').split(',').filter(Boolean);
    tags.forEach(function (t) {
      meta.appendChild(makeEl('span', 'ad-tag ad-tag-neutral', t.trim()));
    });
    bar.appendChild(meta);

    var tools = makeEl('div', 'ad-demo-tools');
    var modes = makeEl('div', 'ad-demo-modes');
    modes.setAttribute('role', 'tablist');
    var btnPrev = makeEl('button', 'ad-demo-mode is-active', '示例预览');
    btnPrev.type = 'button';
    btnPrev.setAttribute('data-mode', 'preview');
    btnPrev.setAttribute('aria-pressed', 'true');
    var btnHtml = makeEl('button', 'ad-demo-mode', 'HTML');
    btnHtml.type = 'button';
    btnHtml.setAttribute('data-mode', 'html');
    btnHtml.setAttribute('aria-pressed', 'false');
    var btnJs = makeEl('button', 'ad-demo-mode', 'JS');
    btnJs.type = 'button';
    btnJs.setAttribute('data-mode', 'js');
    btnJs.setAttribute('aria-pressed', 'false');
    btnJs.hidden = !snippets[id] || !snippets[id].js;

    modes.appendChild(btnPrev);
    modes.appendChild(btnHtml);
    modes.appendChild(btnJs);

    var copyBtn = makeEl('button', 'layui-btn layui-btn-primary layui-btn-xs', '复制 HTML');
    copyBtn.type = 'button';
    tools.appendChild(modes);
    tools.appendChild(copyBtn);
    bar.appendChild(tools);

    var codeWrap = makeEl('div', 'ad-demo-code');
    codeWrap.hidden = true;
    var codeHead = makeEl('div', 'ad-code-head');
    var codeLang = makeEl('span', '', 'HTML 片段（可直接复制到 .ad-container 内）');
    codeHead.appendChild(codeLang);
    var pre = makeEl('pre', 'ad-code-pre');
    var codeEl = makeEl('code', '', snippets[id].html);
    pre.appendChild(codeEl);
    codeWrap.appendChild(codeHead);
    codeWrap.appendChild(pre);

    box.insertBefore(bar, stage);
    box.appendChild(codeWrap);

    var currentMode = 'preview';
    function setMode(mode) {
      currentMode = mode;
      [btnPrev, btnHtml, btnJs].forEach(function (b) {
        var active = b.getAttribute('data-mode') === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (mode === 'preview') {
        stage.hidden = false;
        codeWrap.hidden = true;
        copyBtn.textContent = '复制 HTML';
        window.dispatchEvent(new Event('resize'));
      } else if (mode === 'html') {
        stage.hidden = true;
        codeWrap.hidden = false;
        copyBtn.textContent = '复制 HTML';
        codeLang.textContent = 'HTML 结构（配合 admin.css 与 Layui 2.13.9）';
        codeEl.textContent = snippets[id].html;
      } else {
        stage.hidden = true;
        codeWrap.hidden = false;
        copyBtn.textContent = '复制 JS';
        codeLang.textContent = 'JS 用法（放入 layui.use 回调内）';
        codeEl.textContent = snippets[id].js;
      }
    }

    btnPrev.addEventListener('click', function () { setMode('preview'); });
    btnHtml.addEventListener('click', function () { setMode('html'); });
    btnJs.addEventListener('click', function () { setMode('js'); });
    copyBtn.addEventListener('click', function () {
      var kind = currentMode === 'js' ? 'js' : 'html';
      var text = snippets[id][kind] || snippets[id].html;
      copyText(text, function () {
        var msg = kind === 'js' ? 'JS 代码已复制到剪贴板' : 'HTML 代码已复制到剪贴板';
        if (window.layui && layui.layer) layui.layer.msg(msg);
      });
    });

    box._docsSetHtml = function (htmlText) {
      snippets[id].html = dedent(htmlText);
      if (currentMode === 'html') codeEl.textContent = snippets[id].html;
    };
    box._docsSetJs = function (jsText) {
      snippets[id].js = dedent(jsText);
      btnJs.hidden = !snippets[id].js;
      if (currentMode === 'js') codeEl.textContent = snippets[id].js;
    };
  }

  // 立即在 DOMContentLoaded / Layui 自动渲染之前捕获原始 HTML
  function initRemaining(scope) {
    var boxes = (scope || document).querySelectorAll('.ad-demo[data-demo]:not([data-docs-init])');
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].setAttribute('data-docs-init', '1');
      initBox(boxes[i]);
    }
  }
  initRemaining(document);

  var footer = document.getElementById('pageFooter');
  if (footer && window.AdminConfig && window.AdminConfig.footer) {
    footer.textContent = window.AdminConfig.footer.defaultText || '';
  }

  return {
    init: initRemaining,
    registerJs: function (map) {
      Object.keys(map || {}).forEach(function (id) {
        var box = document.querySelector('.ad-demo[data-demo="' + id + '"]');
        if (!box) return;
        if (!box.getAttribute('data-docs-init')) {
          box.setAttribute('data-docs-init', '1');
          initBox(box);
        }
        var item = map[id];
        if (item && typeof item === 'object') {
          if (item.html && box._docsSetHtml) box._docsSetHtml(item.html);
          if (item.js && box._docsSetJs) box._docsSetJs(item.js);
        } else if (box._docsSetJs) {
          box._docsSetJs(item);
        }
      });
    }
  };
})();
