/* 站点配置单一来源：品牌、文档导航、页面元信息与壳层文案。 */
window.AdminConfig = {
  site: {
    name: 'Layui Console',
    subtitle: '组件文档与示例',
    version: '2.13.9',
    logoIcon: 'layui-icon-app',
    titleSuffix: 'Layui 2.13.9 组件文档与中台模板'
  },
  workspace: {
    mark: 'L',
    name: 'Cobalt Console',
    plan: '2.13.9 · 开箱即用中台模板',
    options: [
      { id: 'docs', title: '组件文档与示例（当前）' },
      { id: 'pro', title: '企业版 · 多标签页布局' }
    ],
    switchMessage: '演示环境暂不支持切换工作区'
  },
  menu: [
    {
      group: '开始',
      items: [
        { key: 'index', title: '快速开始', href: 'index.html', icon: 'layui-icon-home' },
        { key: 'layout', title: '布局与壳层', href: 'layout.html', icon: 'layui-icon-template-1' }
      ]
    },
    {
      group: '基础与表单',
      items: [
        { key: 'elements', title: '基础元素', href: 'elements.html', icon: 'layui-icon-component' },
        { key: 'form', title: '表单集合', href: 'form.html', icon: 'layui-icon-form' },
        { key: 'form-practice', title: '表单综合实战业务', href: 'form-practice.html', icon: 'layui-icon-edit' }
      ]
    },
    {
      group: '数据与展示',
      items: [
        {
          key: 'data', title: '数据查询与展示', icon: 'layui-icon-chart', open: true,
          children: [
            { key: 'table', title: '数据查询与表格', href: 'table.html', icon: 'layui-icon-table' },
            { key: 'table-practice', title: '表格数据综合实战业务', href: 'table-practice.html', icon: 'layui-icon-table' },
            { key: 'datacenter', title: '数据中心与图表', href: 'datacenter.html', icon: 'layui-icon-chart' },
            { key: 'data-report', title: '数据报表', href: 'data-report.html', icon: 'layui-icon-chart-screen' }
          ]
        }
      ]
    },
    {
      group: '交互组件',
      items: [
        {
          key: 'interact', title: '导航与反馈', icon: 'layui-icon-tabs', open: true,
          children: [
            { key: 'navigation', title: '导航与 Tabs', href: 'navigation.html', icon: 'layui-icon-tabs' },
            { key: 'layer', title: '弹层与反馈', href: 'layer.html', icon: 'layui-icon-layer' },
            { key: 'transfer', title: '穿梭框组件', href: 'transfer.html', icon: 'layui-icon-transfer' }
          ]
        }
      ]
    },
    {
      group: '权限示例',
      items: [
        { key: 'admin-management', title: '管理员管理', href: 'admin-management.html', icon: 'layui-icon-username' },
        { key: 'permission-allocation', title: '权限分配管理', href: 'permission-allocation.html', icon: 'layui-icon-auz' },
        { key: 'menu-management', title: '菜单管理', href: 'menu-management.html', icon: 'layui-icon-list' }
      ]
    },
    {
      group: '页面示例',
      items: [
        { key: 'login', title: '登录', href: 'login.html', icon: 'layui-icon-password' },
        { key: 'register', title: '注册', href: 'register.html', icon: 'layui-icon-username' }
      ]
    }
  ],
  pages: {
    index: {
      title: '快速开始',
      crumb: [{ text: '开始' }, { text: '快速开始' }],
      status: { tone: 'success', text: 'Layui 2.13.9 · 离线可用' }
    },
    layout: {
      title: '布局与壳层',
      crumb: [{ text: '开始' }, { text: '布局与壳层' }],
      status: { tone: 'success', text: '响应式壳层 · 240 / 56' }
    },
    elements: {
      title: '基础元素',
      crumb: [{ text: '基础与表单' }, { text: '基础元素' }],
      status: { tone: 'success', text: 'Cobalt Console 色彩与字体' }
    },
    form: {
      title: '表单集合',
      crumb: [{ text: '基础与表单' }, { text: '表单集合' }],
      status: { tone: 'success', text: 'form · 校验摘要 · 弹层提交' }
    },
    'form-practice': {
      title: '表单综合实战业务',
      crumb: [{ text: '基础与表单' }, { text: '表单综合实战业务' }],
      status: { tone: 'success', text: '复选框 · 上传预览 · 动态明细 · 分步向导' }
    },
    table: {
      title: '数据查询与表格',
      crumb: [{ text: '数据与展示' }, { text: '数据查询与表格' }],
      status: { tone: 'success', text: '多条件查询 · table · 批量操作' }
    },
    'table-practice': {
      title: '表格数据综合实战业务',
      crumb: [{ text: '数据与展示' }, { text: '表格数据综合实战业务' }],
      status: { tone: 'success', text: 'KPI · 查询 · 批量 · 抽屉 · 导出' }
    },
    datacenter: {
      title: '数据中心与图表',
      crumb: [{ text: '数据与展示' }, { text: '数据中心与图表' }],
      status: { tone: 'success', text: 'ECharts 5.5.1 · 缺失降级' }
    },
    'data-report': {
      title: '数据报表',
      crumb: [{ text: '数据与展示' }, { text: '数据报表' }],
      status: { tone: 'success', text: '异步加载 · 虚拟滚动 · 懒渲染图表 · 多维汇总' }
    },
    navigation: {
      title: '导航与 Tabs',
      crumb: [{ text: '交互组件' }, { text: '导航与 Tabs' }],
      status: { tone: 'success', text: 'nav · tabs · dropdown' }
    },
    layer: {
      title: '弹层与反馈',
      crumb: [{ text: '交互组件' }, { text: '弹层与反馈' }],
      status: { tone: 'success', text: 'layer 官方示例合集 · M-06' }
    },
    transfer: {
      title: '穿梭框组件',
      crumb: [{ text: '交互组件' }, { text: '穿梭框组件' }],
      status: { tone: 'success', text: 'transfer · 搜索 · 禁用项 · onchange' }
    },
    'admin-management': {
      title: '管理员管理',
      crumb: [{ text: '权限示例' }, { text: '管理员管理' }],
      status: { tone: 'success', text: '管理员 CRUD · 角色分配 · 批量启停 · 抽屉' }
    },
    'permission-allocation': {
      title: '权限分配管理',
      crumb: [{ text: '权限示例' }, { text: '权限分配管理' }],
      status: { tone: 'success', text: '角色列表 · 权限树 · 数据范围 · 未保存拦截' }
    },
    'menu-management': {
      title: '菜单管理',
      crumb: [{ text: '权限示例' }, { text: '菜单管理' }],
      status: { tone: 'success', text: '树形菜单 · 新增子项 · 启停显隐 · 递归删除' }
    },
    login: {
      title: '登录',
      crumb: [{ text: '页面示例' }, { text: '登录' }],
      status: { tone: 'success', text: 'auth · 双栏布局 · 表单校验' }
    },
    register: {
      title: '注册',
      crumb: [{ text: '页面示例' }, { text: '注册' }],
      status: { tone: 'success', text: 'auth · 验证码 · 表单校验' }
    }
  },
  user: {
    name: '许澄',
    initial: '许',
    role: '前端架构 / 模板示例',
    headerRole: '开发者',
    avatarTone: 'primary'
  },
  quota: {
    label: '本月算力额度',
    percent: 68,
    note: '已消耗 1,280 万 token，剩余约 602 万'
  },
  notice: {
    unread: true,
    emptyMessage: '暂无新通知（演示）',
    items: []
  },
  userMenu: {
    settingMessage: '演示环境暂不支持打开个人设置',
    items: [
      { id: 'settings', title: '个人设置', message: '演示环境暂不支持打开个人设置' },
      { id: 'logout', title: '退出登录', message: '演示环境暂不支持退出登录' }
    ]
  },
  footer: {
    defaultText: 'Layui 2.13.9 · 官方组件示例与中台模板骨架'
  }
};
