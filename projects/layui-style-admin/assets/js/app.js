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
  var frames = {};
  var activeFrame = null;
  var originMain = null;
  var routeProgress = null;
  var routeLoading = null;
  var routeDelayTimer = null;
  var routeCleanupTimer = null;
  var frameCleanupTimer = null;
  var preloadHoverTimer = null;
  var preloadHoverKey = '';
  var layerApi = null;
  var shellDrawerIndex = null;
  var hrefToKey = {};
  var keyToHref = {};
  var navFlyout = null;
  var navFlyoutHeadIcon = null;
  var navFlyoutTitle = null;
  var navFlyoutCount = null;
  var navFlyoutList = null;
  var navFlyoutTrigger = null;
  var navFlyoutOpenTimer = null;
  var navFlyoutCloseTimer = null;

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
    closeNavFlyout(false);
    var parents = document.querySelectorAll('.ad-nav .ad-nav-item-parent > a[data-submenu="1"]');
    for (var i = 0; i < parents.length; i++) {
      var parentLi = parents[i].parentNode;
      if (collapsed) {
        parents[i].setAttribute('aria-haspopup', 'menu');
        parents[i].setAttribute('aria-expanded', 'false');
      } else {
        parents[i].removeAttribute('aria-haspopup');
        parents[i].setAttribute('aria-expanded', parentLi.classList.contains('is-open') ? 'true' : 'false');
      }
    }
    if (!collapseBtn) return;
    collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    collapseBtn.setAttribute('aria-label', collapsed ? '展开侧栏' : '收起侧栏');
    collapseBtn.title = collapsed ? '展开侧栏' : '收起侧栏';
    if (collapseIcon) {
      collapseIcon.className = 'layui-icon ' + (collapsed ? 'layui-icon-spread-left' : 'layui-icon-shrink-right');
    }
  }

  function clearNavFlyoutTimers() {
    if (navFlyoutOpenTimer) {
      clearTimeout(navFlyoutOpenTimer);
      navFlyoutOpenTimer = null;
    }
    if (navFlyoutCloseTimer) {
      clearTimeout(navFlyoutCloseTimer);
      navFlyoutCloseTimer = null;
    }
  }

  function ensureNavFlyout() {
    if (navFlyout) return navFlyout;
    navFlyout = make('div', 'ad-nav-flyout');
    navFlyout.id = 'adNavFlyout';
    navFlyout.hidden = true;
    navFlyout.setAttribute('role', 'menu');
    var head = make('div', 'ad-nav-flyout-head');
    navFlyoutHeadIcon = makeIcon('layui-icon-app', 'ad-nav-icon');
    navFlyoutTitle = make('span', 'ad-nav-flyout-title');
    navFlyoutCount = make('span', 'ad-nav-flyout-count');
    head.appendChild(navFlyoutHeadIcon);
    head.appendChild(navFlyoutTitle);
    head.appendChild(navFlyoutCount);
    navFlyoutList = make('div', 'ad-nav-flyout-list');
    navFlyout.appendChild(head);
    navFlyout.appendChild(navFlyoutList);
    navFlyout.addEventListener('pointerenter', function () {
      if (navFlyoutCloseTimer) {
        clearTimeout(navFlyoutCloseTimer);
        navFlyoutCloseTimer = null;
      }
    });
    navFlyout.addEventListener('pointerleave', function () {
      scheduleNavFlyoutClose(160);
    });
    navFlyout.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a')) closeNavFlyout(false);
    });
    navFlyout.addEventListener('keydown', handleNavFlyoutKeydown);
    navFlyout.addEventListener('focusout', function (e) {
      if (!navFlyoutTrigger) return;
      if (e.relatedTarget && (navFlyout.contains(e.relatedTarget) || navFlyoutTrigger === e.relatedTarget)) return;
      scheduleNavFlyoutClose(80);
    });
    document.body.appendChild(navFlyout);
    return navFlyout;
  }

  function positionNavFlyout(trigger) {
    if (!side || !navFlyout) return;
    var sideRect = side.getBoundingClientRect();
    var itemRect = trigger.getBoundingClientRect();
    navFlyout.style.visibility = 'hidden';
    navFlyout.style.top = '0px';
    navFlyout.style.left = Math.round(sideRect.right + 8) + 'px';
    navFlyoutList.style.maxHeight = '';
    var panelHeight = navFlyout.offsetHeight;
    var top = Math.max(8, Math.min(itemRect.top - 8, window.innerHeight - panelHeight - 8));
    navFlyout.style.top = Math.round(top) + 'px';
    var chromeHeight = navFlyout.offsetHeight - navFlyoutList.offsetHeight;
    navFlyoutList.style.maxHeight = Math.max(140, window.innerHeight - top - 8 - chromeHeight) + 'px';
    navFlyout.style.visibility = '';
    panelHeight = navFlyout.offsetHeight;
    var arrowTop = Math.max(14, Math.min(panelHeight - 14, itemRect.top + itemRect.height / 2 - top));
    navFlyout.style.setProperty('--ad-flyout-arrow', arrowTop + 'px');
  }

  function openNavFlyout(li, trigger, focusFirst) {
    if (!collapsed || window.innerWidth < 1024 || !li || !trigger) return;
    var sub = findSub(li);
    if (!sub) return;
    var links = sub.querySelectorAll('[data-nav-item] > a');
    if (!links.length) return;
    ensureNavFlyout();
    clearNavFlyoutTimers();
    if (navFlyoutTrigger && navFlyoutTrigger !== trigger) {
      navFlyoutTrigger.parentNode.classList.remove('is-flyout-open');
      navFlyoutTrigger.setAttribute('aria-expanded', 'false');
    }
    navFlyoutList.textContent = '';
    var title = trigger.getAttribute('data-title') || trigger.textContent || '快捷入口';
    var sourceIcon = trigger.querySelector('.ad-nav-icon');
    navFlyoutHeadIcon.className = sourceIcon ? sourceIcon.className : 'layui-icon layui-icon-app';
    navFlyoutTitle.textContent = title;
    var count = 0;
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (link.getAttribute('data-submenu') === '1') continue;
      var href = link.getAttribute('href');
      if (!href || href === 'javascript:;') continue;
      var itemLi = link.parentNode;
      var itemKey = itemLi.getAttribute('data-nav-key') || '';
      var clone = link.cloneNode(true);
      clone.className = 'ad-nav-flyout-link' + (itemKey === currentKey ? ' is-active' : '');
      clone.setAttribute('role', 'menuitem');
      clone.removeAttribute('aria-haspopup');
      clone.removeAttribute('aria-expanded');
      if (itemKey === currentKey) clone.setAttribute('aria-current', 'page');
      else clone.removeAttribute('aria-current');
      var arrow = clone.querySelector('.ad-nav-arrow');
      if (arrow) arrow.parentNode.removeChild(arrow);
      navFlyoutList.appendChild(clone);
      count++;
    }
    if (!count) {
      closeNavFlyout(false);
      return;
    }
    navFlyoutCount.textContent = count + ' 个入口';
    navFlyout.setAttribute('aria-label', title + ' 快捷入口');
    navFlyoutTrigger = trigger;
    trigger.parentNode.classList.add('is-flyout-open');
    trigger.setAttribute('aria-haspopup', 'menu');
    trigger.setAttribute('aria-controls', 'adNavFlyout');
    trigger.setAttribute('aria-expanded', 'true');
    navFlyout.hidden = false;
    positionNavFlyout(trigger);
    if (focusFirst) {
      var first = navFlyoutList.querySelector('a');
      if (first) first.focus();
    }
  }

  function closeNavFlyout(restoreFocus) {
    if (navFlyoutOpenTimer) {
      clearTimeout(navFlyoutOpenTimer);
      navFlyoutOpenTimer = null;
    }
    if (navFlyoutCloseTimer) {
      clearTimeout(navFlyoutCloseTimer);
      navFlyoutCloseTimer = null;
    }
    var trigger = navFlyoutTrigger;
    navFlyoutTrigger = null;
    if (trigger) {
      trigger.setAttribute('aria-expanded', 'false');
      if (trigger.parentNode) trigger.parentNode.classList.remove('is-flyout-open');
    }
    if (navFlyout) navFlyout.hidden = true;
    if (restoreFocus && trigger && collapsed) trigger.focus();
  }

  function scheduleNavFlyoutClose(delay) {
    if (navFlyoutCloseTimer) clearTimeout(navFlyoutCloseTimer);
    navFlyoutCloseTimer = setTimeout(function () {
      navFlyoutCloseTimer = null;
      if (navFlyout && navFlyout.contains(document.activeElement)) return;
      closeNavFlyout(false);
    }, delay || 160);
  }

  function handleNavFlyoutKeydown(e) {
    if (!navFlyout) return;
    var links = navFlyoutList.querySelectorAll('a');
    if (!links.length) return;
    var index = Array.prototype.indexOf.call(links, document.activeElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      var step = e.key === 'ArrowDown' ? 1 : -1;
      var next = index < 0 ? 0 : (index + step + links.length) % links.length;
      links[next].focus();
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      links[e.key === 'Home' ? 0 : links.length - 1].focus();
    } else if (e.key === 'Escape' || e.key === 'ArrowLeft') {
      e.preventDefault();
      closeNavFlyout(true);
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

  function makeSkeleton(className) {
    return make('span', 'ad-route-skeleton ' + className);
  }

  function ensureRouteUi() {
    if (!shellBody || routeProgress) return;
    routeProgress = make('div', 'ad-route-progress');
    routeProgress.setAttribute('aria-hidden', 'true');
    routeProgress.appendChild(make('span'));
    document.body.appendChild(routeProgress);
    routeLoading = make('div', 'ad-route-loading');
    routeLoading.hidden = true;
    routeLoading.setAttribute('aria-hidden', 'true');
    var inner = make('div', 'ad-route-loading-inner');
    inner.appendChild(makeSkeleton('ad-route-skeleton-title'));
    inner.appendChild(makeSkeleton('ad-route-skeleton-sub'));
    var grid = make('div', 'ad-route-skeleton-grid');
    for (var i = 0; i < 4; i++) grid.appendChild(makeSkeleton('ad-route-skeleton-card'));
    inner.appendChild(grid);
    inner.appendChild(makeSkeleton('ad-route-skeleton-block'));
    routeLoading.appendChild(inner);
    document.body.appendChild(routeLoading);
  }

  function clearRouteTimers() {
    if (routeDelayTimer) {
      clearTimeout(routeDelayTimer);
      routeDelayTimer = null;
    }
    if (routeCleanupTimer) {
      clearTimeout(routeCleanupTimer);
      routeCleanupTimer = null;
    }
  }

  function resetRouteUi() {
    clearRouteTimers();
    document.body.classList.remove('ad-route-busy', 'ad-route-done');
    if (routeLoading) {
      routeLoading.hidden = true;
      routeLoading.classList.remove('is-leaving');
    }
    if (shellBody) shellBody.removeAttribute('aria-busy');
  }

  function beginRouteLoad(key) {
    if (!routeProgress) return;
    resetRouteUi();
    if (shellBody) shellBody.setAttribute('aria-busy', 'true');
    // 120ms 内完成的本地页直接切换，避免加载层一闪而过。
    routeDelayTimer = setTimeout(function () {
      routeDelayTimer = null;
      if (currentKey !== key) return;
      document.body.classList.remove('ad-route-busy', 'ad-route-done');
      void routeProgress.offsetWidth;
      document.body.classList.add('ad-route-busy');
      routeLoading.hidden = false;
      routeLoading.classList.remove('is-leaving');
    }, 120);
  }

  function finishRouteLoad(key) {
    if (!routeProgress || currentKey !== key) return;
    clearRouteTimers();
    if (shellBody) shellBody.removeAttribute('aria-busy');
    var shown = document.body.classList.contains('ad-route-busy') || !routeLoading.hidden;
    if (!shown) {
      document.body.classList.remove('ad-route-busy', 'ad-route-done');
      return;
    }
    document.body.classList.remove('ad-route-busy');
    document.body.classList.add('ad-route-done');
    routeLoading.classList.add('is-leaving');
    routeCleanupTimer = setTimeout(function () {
      routeCleanupTimer = null;
      document.body.classList.remove('ad-route-busy', 'ad-route-done');
      routeLoading.hidden = true;
      routeLoading.classList.remove('is-leaving');
    }, 180);
  }

  function frameSrc(key) {
    var href = routeHref(key);
    return href + (href.indexOf('?') >= 0 ? '&' : '?') + 'embed=1';
  }

  function ensureFrame(key) {
    if (frames[key]) return frames[key];
    if (!shellBody) return null;
    var f = document.createElement('iframe');
    f.className = 'ad-shell-frame';
    f.hidden = true;
    f.setAttribute('aria-hidden', 'true');
    f.setAttribute('data-key', key);
    f.title = ((config.pages && config.pages[key] && config.pages[key].title) || '页面内容') + ' - ' + (site().name || '内容');
    f.setAttribute('aria-label', '文档内容');
    f.addEventListener('load', function () {
      if (f.getAttribute('data-loaded') === '1') return;
      try {
        // Ignore the initial about:blank load before the real embedded page starts.
        if (!f.contentWindow || f.contentWindow.location.href === 'about:blank') return;
      } catch (err) {}
      f.setAttribute('data-loaded', '1');
      if (currentKey === key && !embedded) {
        finishRouteLoad(key);
        activateFrame(key, f);
      }
    });
    frames[key] = f;
    f.src = frameSrc(key);
    shellBody.appendChild(f);
    return f;
  }

  function preloadFrame(key) {
    if (embedded || !key || !config.pages || !config.pages[key]) return null;
    if (key === initialPageKey || key === currentKey) return null;
    return ensureFrame(key);
  }

  function activateFrame(key, f) {
    if (!f) return;
    if (!originMain) originMain = shellBody.querySelector('.ad-main');
    if (frameCleanupTimer) {
      clearTimeout(frameCleanupTimer);
      frameCleanupTimer = null;
    }
    var previous = activeFrame;
    Object.keys(frames).forEach(function (k) {
      var item = frames[k];
      if (item === f) return;
      item.classList.remove('is-active');
      if (item === previous && !item.hidden) {
        item.setAttribute('aria-hidden', 'true');
        item.classList.add('is-leaving');
      } else {
        item.classList.remove('is-leaving');
        item.hidden = true;
        item.setAttribute('aria-hidden', 'true');
      }
    });
    f.hidden = false;
    f.removeAttribute('aria-hidden');
    f.classList.remove('is-leaving', 'is-active');
    void f.offsetWidth;
    f.classList.add('is-active');
    activeFrame = f;
    document.body.classList.add('ad-frame-active');
    frameCleanupTimer = setTimeout(function () {
      frameCleanupTimer = null;
      if (activeFrame !== f) return;
      Object.keys(frames).forEach(function (k) {
        var item = frames[k];
        if (item === f) return;
        item.hidden = true;
        item.classList.remove('is-leaving', 'is-active');
        item.setAttribute('aria-hidden', 'true');
      });
      if (currentKey !== initialPageKey && originMain) originMain.hidden = true;
    }, 200);
  }

  function showEmbed(key) {
    if (!shellBody) return;
    if (!originMain) originMain = shellBody.querySelector('.ad-main');
    ensureRouteUi();
    var f = ensureFrame(key);
    if (!f) return;
    document.body.classList.add('ad-frame-active');
    if (f.getAttribute('data-loaded') === '1') {
      resetRouteUi();
      activateFrame(key, f);
      return;
    }
    beginRouteLoad(key);
  }

  function showMain() {
    if (frameCleanupTimer) {
      clearTimeout(frameCleanupTimer);
      frameCleanupTimer = null;
    }
    resetRouteUi();
    activeFrame = null;
    Object.keys(frames).forEach(function (k) {
      var item = frames[k];
      item.hidden = true;
      item.classList.remove('is-active', 'is-leaving');
      item.setAttribute('aria-hidden', 'true');
    });
    if (originMain) originMain.hidden = false;
    document.body.classList.remove('ad-frame-active');
    if (shellBody) shellBody.scrollTop = 0;
  }

  function requestPreload(link, immediate) {
    if (!link || link.target === '_blank' || link.hasAttribute('download')) return;
    var raw = link.getAttribute('href');
    var key = resolveKeyFromHref(raw);
    if (!key || key === currentKey) return;
    if (embedded) {
      if (!immediate && preloadHoverKey === key) return;
      preloadHoverKey = key;
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'ad:preload', href: raw }, '*');
      }
      return;
    }
    if (key === initialPageKey || frames[key]) return;
    if (immediate) {
      if (preloadHoverTimer) {
        clearTimeout(preloadHoverTimer);
        preloadHoverTimer = null;
      }
      preloadFrame(key);
      return;
    }
    if (preloadHoverKey === key && preloadHoverTimer) return;
    if (preloadHoverTimer) clearTimeout(preloadHoverTimer);
    preloadHoverKey = key;
    preloadHoverTimer = setTimeout(function () {
      preloadHoverTimer = null;
      if (currentKey !== key) preloadFrame(key);
    }, 120);
  }

  function handlePreloadEvent(e, immediate) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (link) requestPreload(link, immediate);
  }

  function scheduleIdlePreload() {
    if (embedded || !config.preload || !config.preload.length) return;
    if (window.innerWidth < 768) return;
    if (navigator.connection && navigator.connection.saveData) return;
    var keys = config.preload.filter(function (key) {
      return key !== initialPageKey && key !== currentKey && config.pages && config.pages[key] && !frames[key];
    });
    if (!keys.length) return;
    var next = function () {
      var key = keys.shift();
      if (!key) return;
      preloadFrame(key);
      if (keys.length) setTimeout(next, 260);
    };
    var start = function () { setTimeout(next, 120); };
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1400 });
    else setTimeout(start, 600);
  }

  function routeTo(key, push) {
    if (!key || !config.pages || !config.pages[key]) return;
    closeNavFlyout(false);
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
    if (!e || !e.source) return;
    if (e.origin && e.origin !== 'null' && e.origin !== window.location.origin) return;
    var matched = false;
    Object.keys(frames).forEach(function (key) {
      if (frames[key].contentWindow === e.source) matched = true;
    });
    if (!matched) return;
    var msg = e.data || {};
    if (msg.type === 'ad:navigate' && msg.href) {
      var key = resolveKeyFromHref(msg.href);
      if (key) routeTo(key, true);
      return;
    }
    if (msg.type === 'ad:preload' && msg.href) {
      var preloadKey = resolveKeyFromHref(msg.href);
      if (preloadKey) preloadFrame(preloadKey);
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
        var li = link.parentNode;
        if (collapsed && window.innerWidth >= 1024) {
          if (navFlyoutTrigger === link && navFlyout && !navFlyout.hidden) closeNavFlyout(true);
          else openNavFlyout(li, link, e.detail === 0);
          return;
        }
        var sub = findSub(li);
        if (!sub) return;
        var open = !li.classList.contains('is-open');
        li.classList.toggle('is-open', open);
        sub.hidden = !open;
        link.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      closeNavFlyout(false);
      if (link.closest('.ad-nav, .ad-side-brand')) closeSidebar(false);
    });
    side.addEventListener('pointerover', function (e) {
      if (!collapsed || window.innerWidth < 1024) return;
      var link = e.target.closest ? e.target.closest('.ad-nav .layui-nav-item > a') : null;
      if (!link || !side.contains(link)) return;
      var li = link.parentNode;
      if (!li.classList.contains('ad-nav-item-parent')) {
        if (navFlyoutOpenTimer) {
          clearTimeout(navFlyoutOpenTimer);
          navFlyoutOpenTimer = null;
        }
        scheduleNavFlyoutClose(120);
        return;
      }
      if (navFlyoutTrigger === link) {
        if (navFlyoutCloseTimer) {
          clearTimeout(navFlyoutCloseTimer);
          navFlyoutCloseTimer = null;
        }
        return;
      }
      if (navFlyoutOpenTimer) clearTimeout(navFlyoutOpenTimer);
      navFlyoutOpenTimer = setTimeout(function () {
        navFlyoutOpenTimer = null;
        openNavFlyout(li, link, false);
      }, 60);
    });
    side.addEventListener('pointerleave', function () {
      if (navFlyoutOpenTimer) {
        clearTimeout(navFlyoutOpenTimer);
        navFlyoutOpenTimer = null;
      }
      if (collapsed) scheduleNavFlyoutClose(160);
    });
    side.addEventListener('focusin', function (e) {
      if (!collapsed || window.innerWidth < 1024) return;
      var link = e.target.closest ? e.target.closest('.ad-nav .layui-nav-item > a') : null;
      if (!link) return;
      if (link.parentNode.classList.contains('ad-nav-item-parent')) openNavFlyout(link.parentNode, link, false);
      else closeNavFlyout(false);
    });
    side.addEventListener('keydown', function (e) {
      if (!collapsed || window.innerWidth < 1024) return;
      var link = e.target.closest ? e.target.closest('.ad-nav .ad-nav-item-parent > a[data-submenu="1"]') : null;
      if (!link) return;
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        openNavFlyout(link.parentNode, link, true);
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        openNavFlyout(link.parentNode, link, true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeNavFlyout(true);
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' && e.keyCode !== 27) return;
    if (navFlyout && !navFlyout.hidden) {
      e.preventDefault();
      closeNavFlyout(true);
      return;
    }
    if (drawerOpen) closeSidebar(true);
  });
  window.addEventListener('resize', function () {
    closeNavFlyout(false);
    if (window.innerWidth >= 1024 && drawerOpen) closeSidebar(false);
    if (window.innerWidth < 1024 && collapsed) setCollapsed(false);
  });
  window.addEventListener('scroll', function () {
    if (collapsed && navFlyout && !navFlyout.hidden) closeNavFlyout(false);
  }, true);

  document.addEventListener('click', handleDocLinkClick);
  document.addEventListener('click', function (e) {
    if (!navFlyout || navFlyout.hidden) return;
    if (navFlyout.contains(e.target) || (side && side.contains(e.target))) return;
    closeNavFlyout(false);
  });
  document.addEventListener('pointerover', function (e) { handlePreloadEvent(e, false); });
  document.addEventListener('focusin', function (e) { handlePreloadEvent(e, true); });
  if (!embedded) {
    window.addEventListener('message', handleParentMessage);
    window.addEventListener('hashchange', routeFromHash);
    routeFromHash();
    scheduleIdlePreload();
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
    });
  }
})();
