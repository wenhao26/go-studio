/* 公共壳层：按 config.js 渲染浅色文档侧栏、顶栏面包屑、多级菜单、侧栏收起与移动端抽屉。 */
(function () {
  var config = window.AdminConfig || {};
  var data = window.AdminData || { counts: {} };
  var counts = data.counts || {};
  var pageKey = document.body ? document.body.getAttribute('data-page') : '';
  var embedded = /[?&]embed=1(?:&|$)/.test(window.location.search);
  var initialPageKey = pageKey;
  var currentKey = pageKey;
  var meta = config.pages && config.pages[pageKey];
  var drawerOpen = false;
  var collapsed = false;
  var menuBtn = null;
  var collapseBtn = null;
  var collapseIcon = null;
  var side = null;
  var mask = null;
  var shellBody = null;
  var crumbEl = null;
  var statusEl = null;
  var frame = null;
  var originMain = null;
  var layerApi = null;
  var shellDrawerIndex = null;
  var hrefToKey = {};
  var keyToHref = {};

  if (embedded && document.body) document.body.classList.add('ad-embed');

  function collectMenuItems(items) {
    (items || []).forEach(function (item) {
      if (item.href) {
        var href = String(item.href).replace(/^\.?\//, '');
        hrefToKey[href] = item.key;
        keyToHref[item.key] = href;
      }
      collectMenuItems(item.children);
    });
  }
  (config.menu || []).forEach(function (group) { collectMenuItems(group.items); });
  Object.keys(config.pages || {}).forEach(function (key) {
    if (!keyToHref[key]) {
      keyToHref[key] = key + '.html';
      hrefToKey[key + '.html'] = key;
    }
  });

  function routeHref(key) {
    return keyToHref[key] || (key + '.html');
  }

  function resolveKeyFromHref(raw) {
    if (!raw) return '';
    raw = String(raw).trim();
    if (!raw || raw.charAt(0) === '#' || /^(?:javascript|mailto|tel|data):/i.test(raw) || /^(?:[a-z]+:)?\/\//i.test(raw)) return '';
    var path = raw.split('#')[0].split('?')[0].replace(/^\.?\//, '');
    if (!path || path.indexOf('/') >= 0) return '';
    return hrefToKey[path] || hrefToKey[path + '.html'] || '';
  }

  function make(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function makeIcon(className, extra) {
    var i = make('i', 'layui-icon ' + className + (extra ? ' ' + extra : ''));
    i.setAttribute('aria-hidden', 'true');
    return i;
  }

  function site() { return config.site || {}; }
  function workspace() { return config.workspace || {}; }
  function user() { return config.user || {}; }
  function quota() { return config.quota || {}; }

  function renderBreadcrumb() {
    if (!crumbEl) return;
    crumbEl.textContent = '';
    var home = make('a', 'ad-crumb-home');
    home.href = 'index.html';
    home.setAttribute('aria-label', '返回快速开始');
    home.appendChild(makeIcon('layui-icon-home'));
    crumbEl.appendChild(home);
    var items = (meta && (meta.crumb || meta.breadcrumb)) || [];
    items.forEach(function (item, index) {
      var sep = make('span', 'ad-crumb-sep', '/');
      sep.setAttribute('aria-hidden', 'true');
      crumbEl.appendChild(sep);
      var isLast = index === items.length - 1;
      if (item.href && !isLast) {
        var a = make('a', 'ad-crumb-link', item.text);
        a.href = item.href;
        crumbEl.appendChild(a);
      } else if (isLast) {
        var current = make('span', 'ad-crumb-current', item.text);
        current.setAttribute('aria-current', 'page');
        crumbEl.appendChild(current);
      } else {
        crumbEl.appendChild(make('span', 'ad-crumb-group', item.text));
      }
    });
  }

  function renderStatus() {
    if (!statusEl) return;
    statusEl.textContent = '';
    if (!meta || !meta.status) {
      statusEl.hidden = true;
      return;
    }
    statusEl.hidden = false;
    var statusText = meta.status.text || '';
    if (statusText.indexOf('{n}') >= 0) {
      var count = Number(counts[meta.status.countKey]) || 0;
      statusText = statusText.replace('{n}', count);
    }
    statusEl.appendChild(make('i', 'ad-dot ad-dot-' + (meta.status.tone || 'success')));
    statusEl.appendChild(make('span', '', statusText));
  }

  function applyMeta(key) {
    meta = (config.pages && config.pages[key]) || null;
    if (meta) {
      document.title = meta.title + ' · ' + site().titleSuffix;
    } else {
      console.warn('AdminApp: unknown page key "' + key + '"');
    }
    if (embedded) return;
    renderBreadcrumb();
    renderStatus();
  }

  function buildHeader() {
    var header = make('header', 'layui-header ad-header');
    var left = make('div', 'ad-header-left');
    var right = make('div', 'ad-header-right');

    menuBtn = make('button', 'ad-icon-btn ad-menu-btn');
    menuBtn.type = 'button';
    menuBtn.id = 'adMenuBtn';
    menuBtn.setAttribute('aria-label', '打开导航');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.setAttribute('aria-controls', 'adSide');
    menuBtn.appendChild(makeIcon('layui-icon-spread-left'));
    left.appendChild(menuBtn);

    collapseBtn = make('button', 'ad-icon-btn ad-collapse-btn');
    collapseBtn.type = 'button';
    collapseBtn.id = 'adCollapseBtn';
    collapseBtn.setAttribute('aria-label', '收起侧栏');
    collapseBtn.setAttribute('aria-expanded', 'true');
    collapseBtn.setAttribute('aria-controls', 'adSide');
    collapseBtn.title = '收起侧栏';
    collapseIcon = makeIcon('layui-icon-shrink-right');
    collapseBtn.appendChild(collapseIcon);
    left.appendChild(collapseBtn);

    // 面包屑：首页图标 / 分组 / 当前页
    crumbEl = make('nav', 'ad-breadcrumb');
    crumbEl.setAttribute('aria-label', '面包屑');
    left.appendChild(crumbEl);
    renderBreadcrumb();

    statusEl = make('div', 'ad-header-status');
    statusEl.id = 'adHeaderStatus';
    left.appendChild(statusEl);
    renderStatus();

    // 顶栏右侧：版本胶囊 / 通知 / 用户菜单
    var chip = make('span', 'ad-header-chip');
    chip.appendChild(makeIcon('layui-icon-vercode'));
    chip.appendChild(make('span', '', 'Layui ' + (site().version || '2.13.9')));
    right.appendChild(chip);

    var notice = make('button', 'ad-icon-btn ad-notice-btn');
    notice.type = 'button';
    notice.id = 'adNoticeBtn';
    notice.setAttribute('aria-label', '通知');
    notice.appendChild(makeIcon('layui-icon-notice'));
    if (config.notice && config.notice.unread) {
      var noticeDot = make('span', 'ad-notice-dot');
      noticeDot.setAttribute('aria-hidden', 'true');
      notice.appendChild(noticeDot);
    }
    right.appendChild(notice);
    right.appendChild(make('span', 'ad-header-divider'));

    var userBtn = make('button', 'ad-user-trigger');
    userBtn.type = 'button';
    userBtn.id = 'adUserTrigger';
    userBtn.setAttribute('aria-label', '用户菜单');
    userBtn.setAttribute('aria-haspopup', 'menu');
    userBtn.appendChild(make('span', 'ad-avatar ad-avatar-sm ad-avatar-' + (user().avatarTone || 'primary'), user().initial || ''));
    var userMeta = make('span', 'ad-user-meta');
    userMeta.appendChild(make('span', 'ad-user-name', user().name || ''));
    userMeta.appendChild(make('span', 'ad-user-role', user().headerRole || user().role || ''));
    userBtn.appendChild(userMeta);
    userBtn.appendChild(makeIcon('layui-icon-down'));
    right.appendChild(userBtn);

    header.appendChild(left);
    header.appendChild(right);
    return header;
  }

  function buildWorkspace() {
    var ws = workspace();
    var wrap = make('div', 'ad-side-workspace');
    var btn = make('button', 'ad-workspace');
    btn.type = 'button';
    btn.id = 'adWorkspaceTrigger';
    btn.setAttribute('aria-label', '切换工作区');
    btn.setAttribute('aria-haspopup', 'menu');
    btn.appendChild(make('span', 'ad-workspace-mark', ws.mark || ''));
    var text = make('span', 'ad-workspace-text');
    text.appendChild(make('span', 'ad-workspace-name', ws.name || ''));
    text.appendChild(make('span', 'ad-workspace-plan', ws.plan || ''));
    btn.appendChild(text);
    btn.appendChild(makeIcon('layui-icon-down'));
    wrap.appendChild(btn);
    return wrap;
  }

  function itemMatches(item) {
    if (!item) return false;
    if (item.key && item.key === pageKey) return true;
    if (!item.key && item.href && item.href === (pageKey + '.html')) return true;
    return false;
  }

  function hasActiveChild(item) {
    var children = (item && item.children) || [];
    for (var i = 0; i < children.length; i++) {
      if (itemMatches(children[i]) || hasActiveChild(children[i])) return true;
    }
    return false;
  }

  function findSub(li) {
    for (var i = 0; i < li.children.length; i++) {
      if (li.children[i].classList && li.children[i].classList.contains('ad-nav-sub')) return li.children[i];
    }
    return null;
  }

  function renderNavItems(ul, items, level) {
    items.forEach(function (item) {
      var children = item.children || [];
      var active = itemMatches(item);
      var childActive = children.length > 0 && hasActiveChild(item);
      var open = children.length > 0 && (item.open === true || childActive);
      var cls = ['layui-nav-item'];
      if (level > 0) cls.push('ad-nav-subitem');
      if (children.length) cls.push('ad-nav-item-parent');
      if (active) cls.push('layui-this');
      if (childActive) cls.push('is-active-parent');
      if (open) cls.push('is-open');
      var li = make('li', cls.join(' '));
      li.setAttribute('data-nav-item', '1');
      li.setAttribute('data-nav-key', item.key || '');
      if (item.href) li.setAttribute('data-nav-href', item.href);
      li.setAttribute('data-title', item.title || '');
      var link = make('a');
      link.href = children.length ? 'javascript:;' : (item.href || '#');
      link.title = item.title || '';
      link.setAttribute('aria-label', item.title || '');
      if (children.length) {
        link.setAttribute('data-submenu', '1');
        link.setAttribute('role', 'button');
        link.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (active) link.setAttribute('aria-current', 'page');
      if (item.icon) {
        link.appendChild(makeIcon(item.icon, 'ad-nav-icon'));
      }
      link.appendChild(make('span', 'ad-nav-text', item.title || ''));

      if (item.dotKey) {
        var dotCount = Number(counts[item.dotKey]) || 0;
        var dotWrap = make('span', 'ad-nav-dot');
        dotWrap.setAttribute('data-nav-dot', item.key);
        dotWrap.appendChild(make('i', 'ad-dot ad-dot-pulse'));
        dotWrap.appendChild(make('span', 'ad-nav-count', String(dotCount)));
        if (dotCount <= 0) dotWrap.hidden = true;
        link.appendChild(dotWrap);
      }
      if (item.badgeKey) {
        var badgeCount = Number(counts[item.badgeKey]) || 0;
        var badge = make('span', 'ad-nav-badge ad-nav-badge-' + (item.badgeTone || 'neutral'), String(badgeCount) + (item.badgeSuffix || ''));
        badge.setAttribute('data-nav-badge', item.key);
        if (badgeCount <= 0) badge.hidden = true;
        link.appendChild(badge);
      }
      if (children.length) {
        link.appendChild(makeIcon('layui-icon-down', 'ad-nav-arrow'));
      }
      li.appendChild(link);
      if (children.length) {
        var sub = make('ul', 'ad-nav-sub');
        sub.hidden = !open;
        renderNavItems(sub, children, level + 1);
        li.appendChild(sub);
      }
      ul.appendChild(li);
    });
  }

  function buildNav() {
    var nav = make('nav', 'ad-nav-wrap');
    nav.setAttribute('aria-label', '文档导航');
    var ul = make('ul', 'layui-nav layui-nav-tree ad-nav');
    ul.setAttribute('lay-filter', 'adNav');

    (config.menu || []).forEach(function (group) {
      var groupLi = make('li', 'ad-nav-group', group.group || '');
      groupLi.setAttribute('data-nav-group', '1');
      ul.appendChild(groupLi);
      renderNavItems(ul, group.items || [], 0);
    });

    nav.appendChild(ul);
    return nav;
  }

  function buildQuota() {
    var q = quota();
    var box = make('div', 'ad-quota');
    var head = make('div', 'ad-quota-head');
    head.appendChild(make('span', 'ad-quota-label', q.label || ''));
    head.appendChild(make('span', 'ad-quota-percent', (Number(q.percent) || 0) + '%'));
    box.appendChild(head);

    var pct = Math.max(0, Math.min(100, Number(q.percent) || 0)) + '%';
    var progress = make('div', 'layui-progress ad-progress ad-progress-side');
    progress.setAttribute('lay-percent', pct);
    var bar = make('div', 'layui-progress-bar');
    bar.setAttribute('lay-percent', pct);
    progress.appendChild(bar);
    box.appendChild(progress);
    box.appendChild(make('p', 'ad-quota-note', q.note || ''));
    return box;
  }

  function buildSideFooter() {
    var foot = make('div', 'ad-side-foot');
    foot.appendChild(buildQuota());

    var u = user();
    var row = make('div', 'ad-side-user');
    row.appendChild(make('span', 'ad-avatar ad-avatar-sm ad-avatar-' + (u.avatarTone || 'primary'), u.initial || ''));
    var text = make('span', 'ad-side-user-text');
    text.appendChild(make('span', 'ad-side-user-name', u.name || ''));
    text.appendChild(make('span', 'ad-side-user-role', u.role || ''));
    row.appendChild(text);
    var setting = make('button', 'ad-icon-btn ad-side-setting');
    setting.type = 'button';
    setting.id = 'adSettingBtn';
    setting.setAttribute('aria-label', '个人设置');
    setting.appendChild(makeIcon('layui-icon-set'));
    row.appendChild(setting);
    foot.appendChild(row);
    return foot;
  }

  function buildSidebar() {
    side = make('aside', 'layui-side ad-side');
    side.id = 'adSide';

    var brand = make('div', 'ad-side-brand');
    var brandLink = make('a', 'ad-brand-link');
    brandLink.href = 'index.html';
    brandLink.id = 'adBrandLink';
    var mark = make('span', 'ad-brand-mark');
    mark.appendChild(makeIcon(site().logoIcon || 'layui-icon-app'));
    brandLink.appendChild(mark);
    var brandText = make('span', 'ad-brand-text');
    brandText.appendChild(make('strong', '', site().name || ''));
    brandText.appendChild(make('small', '', site().subtitle || ''));
    brandLink.appendChild(brandText);
    brandLink.appendChild(make('span', 'ad-version-tag', 'v' + (site().version || '2.13.9')));
    brand.appendChild(brandLink);
    side.appendChild(brand);

    side.appendChild(buildWorkspace());

    var body = make('div', 'ad-side-body');
    body.appendChild(buildNav());
    side.appendChild(body);
    side.appendChild(buildSideFooter());
    return side;
  }

  function renderShell() {
    var layout = document.querySelector('.layui-layout-admin');
    var bodyEl = document.querySelector('.layui-body');
    if (!layout || !bodyEl) return;
    shellBody = bodyEl;
    mask = make('div', 'ad-side-mask');
    mask.id = 'adSideMask';
    layout.insertBefore(buildHeader(), bodyEl);
    layout.insertBefore(buildSidebar(), bodyEl);
    layout.insertBefore(mask, bodyEl);
  }

  function updateNavBadge(key, options) {
    var badge = document.querySelector('[data-nav-badge="' + key + '"]');
    if (!badge) return;
    options = options || {};
    var count = Number(options.count) || 0;
    if (count <= 0) {
      badge.hidden = true;
      badge.textContent = '';
      return;
    }
    var tone = options.tone || 'warning';
    badge.className = 'ad-nav-badge ad-nav-badge-' + tone;
    badge.hidden = false;
    badge.textContent = String(count) + (options.suffix != null ? options.suffix : '');
  }

  function openSidebar() {
    if (!side || window.innerWidth >= 1024) return;
    drawerOpen = true;
    document.body.classList.add('ad-drawer-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
    var firstLink = side.querySelector('.ad-nav a');
    if (firstLink) firstLink.focus();
  }

  function closeSidebar(restoreFocus) {
    if (!side) return;
    drawerOpen = false;
    document.body.classList.remove('ad-drawer-open');
    if (menuBtn) {
      menuBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) menuBtn.focus();
    }
  }

  function setCollapsed(next) {
    collapsed = !!next;
    document.body.classList.toggle('ad-side-collapsed', collapsed);
    if (!collapseBtn) return;
    collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    collapseBtn.setAttribute('aria-label', collapsed ? '展开侧栏' : '收起侧栏');
    collapseBtn.title = collapsed ? '展开侧栏' : '收起侧栏';
    if (collapseIcon) {
      collapseIcon.className = 'layui-icon ' + (collapsed ? 'layui-icon-spread-left' : 'layui-icon-shrink-right');
    }
  }

  function updateNav(key) {
    var nav = document.querySelector('.ad-nav');
    if (!nav) return;
    var items = nav.querySelectorAll('[data-nav-item]');
    for (var i = 0; i < items.length; i++) {
      items[i].classList.remove('layui-this', 'is-active-parent');
      var oldLink = items[i].querySelector('a');
      if (oldLink) oldLink.removeAttribute('aria-current');
    }
    var target = nav.querySelector('[data-nav-key="' + key + '"]');
    if (!target) return;
    target.classList.add('layui-this');
    var link = target.querySelector('a');
    if (link) link.setAttribute('aria-current', 'page');
    var parent = target.parentNode;
    while (parent && parent !== nav) {
      if (parent.getAttribute && parent.getAttribute('data-nav-item') === '1') {
        parent.classList.add('is-active-parent', 'is-open');
        var sub = findSub(parent);
        if (sub) sub.hidden = false;
        var toggle = parent.querySelector('a[data-submenu="1"]');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
      }
      parent = parent.parentNode;
    }
    revealActiveNav();
  }

  function revealActiveNav() {
    var body = document.querySelector('.ad-side-body');
    var active = document.querySelector('.ad-nav .layui-this');
    if (!body || !active) return;
    var bodyRect = body.getBoundingClientRect();
    var itemRect = active.getBoundingClientRect();
    if (itemRect.top < bodyRect.top) body.scrollTop += itemRect.top - bodyRect.top - 8;
    else if (itemRect.bottom > bodyRect.bottom) body.scrollTop += itemRect.bottom - bodyRect.bottom + 8;
  }

  function ensureFrame() {
    if (frame || !shellBody) return frame;
    frame = document.createElement('iframe');
    frame.className = 'ad-shell-frame';
    frame.title = '页面内容';
    frame.setAttribute('aria-label', '文档内容');
    shellBody.appendChild(frame);
    return frame;
  }

  function showEmbed(key) {
    if (!shellBody) return;
    if (!originMain) originMain = shellBody.querySelector('.ad-main');
    var f = ensureFrame();
    if (!f) return;
    var href = routeHref(key);
    f.hidden = false;
    f.setAttribute('data-key', key);
    f.src = href + (href.indexOf('?') >= 0 ? '&' : '?') + 'embed=1';
    if (originMain) originMain.hidden = true;
    document.body.classList.add('ad-frame-active');
  }

  function showMain() {
    if (frame) frame.hidden = true;
    if (originMain) originMain.hidden = false;
    document.body.classList.remove('ad-frame-active');
    if (shellBody) shellBody.scrollTop = 0;
  }

  function routeTo(key, push) {
    if (!key || !config.pages || !config.pages[key]) return;
    if (push) {
      var next = '#/' + encodeURIComponent(key);
      if (window.location.hash !== next) window.location.hash = next;
    }
    if (embedded || currentKey === key) return;
    if (shellDrawerIndex != null && layerApi) {
      layerApi.close(shellDrawerIndex);
      shellDrawerIndex = null;
    }
    currentKey = key;
    applyMeta(key);
    updateNav(key);
    if (key === initialPageKey) showMain(); else showEmbed(key);
    if (drawerOpen) closeSidebar(false);
  }

  function routeFromHash() {
    var hash = window.location.hash || '';
    if (hash.indexOf('#/') === 0) {
      var key = '';
      try { key = decodeURIComponent(hash.slice(2)); } catch (err) { key = ''; }
      if (config.pages && config.pages[key]) {
        routeTo(key, false);
        return;
      }
    }
    if (!embedded && currentKey !== initialPageKey) {
      currentKey = initialPageKey;
      applyMeta(initialPageKey);
      updateNav(initialPageKey);
      showMain();
    }
    if (hash.length > 1 && hash.indexOf('#/') !== 0) {
      var target = document.getElementById(hash.slice(1));
      if (target && target.scrollIntoView) target.scrollIntoView();
    }
  }

  function handleDocLinkClick(e) {
    if (e.defaultPrevented || (typeof e.button === 'number' && e.button !== 0) || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest ? e.target.closest('a[href]') : null;
    if (!link) return;
    if (link.target === '_blank' || link.hasAttribute('download')) return;
    var raw = link.getAttribute('href');
    var key = resolveKeyFromHref(raw);
    if (!key) return;
    e.preventDefault();
    if (embedded) {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ad:navigate', href: raw }, '*');
      }
      return;
    }
    routeTo(key, true);
  }

  function openShellDrawer(msg) {
    if (!layerApi) return;
    var layout = {
      t: { anim: 'slideDown', area: ['100%', '220px'] },
      r: { anim: 'slideLeft', area: ['360px', '100%'] },
      b: { anim: 'slideUp', area: ['100%', '220px'] },
      l: { anim: 'slideRight', area: ['360px', '100%'] }
    }[msg.offset];
    if (!layout) return;
    if (shellDrawerIndex != null) {
      layerApi.close(shellDrawerIndex);
      shellDrawerIndex = null;
    }
    shellDrawerIndex = layerApi.open({
      type: 1,
      title: msg.title || '抽屉',
      offset: msg.offset,
      anim: layout.anim,
      area: layout.area,
      shade: 0.35,
      shadeClose: true,
      skin: 'ad-layer-drawer',
      content: msg.content || '',
      end: function () { shellDrawerIndex = null; }
    });
  }

  function handleParentMessage(e) {
    if (!frame || e.source !== frame.contentWindow) return;
    var msg = e.data || {};
    if (msg.type === 'ad:navigate' && msg.href) {
      var key = resolveKeyFromHref(msg.href);
      if (key) routeTo(key, true);
      return;
    }
    if (msg.type === 'ad:drawer') {
      openShellDrawer(msg);
      return;
    }
    if (msg.type === 'ad:layer-close-all') {
      if (layerApi) layerApi.closeAll();
      shellDrawerIndex = null;
    }
  }

  window.AdminApp = {
    updateNavBadge: updateNavBadge,
    openSidebar: openSidebar,
    closeSidebar: closeSidebar,
    toggleCollapse: function () { setCollapsed(!collapsed); }
  };

  applyMeta(pageKey);

  if (!embedded) renderShell();
  if (!embedded) revealActiveNav();

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      if (drawerOpen) closeSidebar(true); else openSidebar();
    });
  }
  if (collapseBtn) {
    collapseBtn.addEventListener('click', function () {
      if (window.innerWidth >= 1024) setCollapsed(!collapsed);
    });
  }
  if (mask) {
    mask.addEventListener('click', function () { closeSidebar(true); });
  }
  if (side) {
    side.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a') : null;
      if (!link || !side.contains(link)) return;
      if (link.getAttribute('data-submenu') === '1') {
        e.preventDefault();
        if (collapsed && window.innerWidth >= 1024) setCollapsed(false);
        var li = link.parentNode;
        var sub = findSub(li);
        if (!sub) return;
        var open = !li.classList.contains('is-open');
        li.classList.toggle('is-open', open);
        sub.hidden = !open;
        link.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      if (link.closest('.ad-nav, .ad-side-brand')) closeSidebar(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.keyCode === 27) && drawerOpen) closeSidebar(true);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth >= 1024 && drawerOpen) closeSidebar(false);
    if (window.innerWidth < 1024 && collapsed) setCollapsed(false);
  });

  document.addEventListener('click', handleDocLinkClick);
  if (!embedded) {
    window.addEventListener('message', handleParentMessage);
    window.addEventListener('hashchange', routeFromHash);
    routeFromHash();
  }

  if (window.layui && layui.use) {
    layui.use(['element', 'dropdown', 'layer'], function () {
      var layer = layui.layer;
      var dropdown = layui.dropdown;
      var element = layui.element;
      layerApi = layer;

      element.render('nav');
      element.render('progress');
      if (embedded) return;

      var ws = workspace();
      dropdown.render({
        elem: '#adWorkspaceTrigger',
        trigger: 'click',
        data: ws.options || [],
        click: function (item) {
          var suffix = item && item.title ? '：' + item.title : '';
          layer.msg((ws.switchMessage || '') + suffix);
        }
      });

      var userMenu = config.userMenu || {};
      dropdown.render({
        elem: '#adUserTrigger',
        trigger: 'click',
        data: userMenu.items || [],
        click: function (item) {
          layer.msg((item && item.message) || userMenu.settingMessage || '');
        }
      });

      var notice = document.getElementById('adNoticeBtn');
      if (notice) {
        notice.addEventListener('click', function () {
          layer.msg((config.notice && config.notice.emptyMessage) || '');
        });
      }
      var setting = document.getElementById('adSettingBtn');
      if (setting) {
        setting.addEventListener('click', function () {
          layer.msg(userMenu.settingMessage || '');
        });
      }
    });
  }
})();
