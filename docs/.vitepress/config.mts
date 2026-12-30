import { defineConfig, type HeadConfig } from 'vitepress'
import { withMermaid } from 'vitepress-plugin-mermaid'

// 公开仓库地址。导航栏的 GitHub 图标、文档里「看源码」的链接都从这里取,改完要再跑一次 `npm run sync`。
// 留空时不显示 GitHub 图标,文档里的源码链接退化成纯文本路径。
// 安装脚本 docs/public/install.sh 里的默认仓库地址是另写的一份,换地址时两处一起改。
export const REPO_URL = 'https://github.com/selena-run/selena'
const SITE_URL = 'https://selena.run'
const DESCRIPTION = '默认用 Claude Code,也可换成 Codex。对话、编辑器、Git、终端和预览在一个窗口里,另有助理管待办和提醒。'

// 代码高亮用默认的 github-light / github-dark,只把对比度不到 4.5 的几种颜色调深(深色主题是调亮)
const CODE_COLORS: Record<string, string> = {
  '--SHIKI-LIGHT:#6A737D': '--shiki-light:#5C646D',
  '--SHIKI-LIGHT:#D73A49': '--shiki-light:#C62B3B',
  '--SHIKI-LIGHT:#22863A': '--shiki-light:#1C7230',
  '--SHIKI-LIGHT:#E36209': '--shiki-light:#AD4900',
  '--SHIKI-DARK:#6A737D': '--shiki-dark:#8B949E',
}

export default withMermaid(
  defineConfig({
    lang: 'zh-CN',
    title: 'Selena',
    description: DESCRIPTION,
    cleanUrls: true,
    sitemap: { hostname: SITE_URL },
    lastUpdated: false,
    // 默认深色(星空背景按深色设计的);右上角开关仍可切浅色,选择记在 localStorage 里
    appearance: 'dark',
    head: [
      ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
      ['meta', { property: 'og:type', content: 'website' }],
      ['meta', { property: 'og:site_name', content: 'Selena' }],
      ['meta', { property: 'og:locale', content: 'zh_CN' }],
      // 由 scripts/images.mjs 生成
      ['meta', { property: 'og:image', content: `${SITE_URL}/og.jpg` }],
      ['meta', { property: 'og:image:width', content: '1200' }],
      ['meta', { property: 'og:image:height', content: '630' }],
      ['meta', { property: 'og:image:alt', content: 'Selena 主界面' }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ],
    // 每页自己的标题、描述和正式地址(描述写在各页 frontmatter 的 description)
    transformHead({ assets, pageData }) {
      if (pageData.isNotFound || pageData.relativePath === '404.md') return
      const url = `${SITE_URL}/${pageData.relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '')}`
      const head: HeadConfig[] = [
        ['link', { rel: 'canonical', href: url }],
        ['meta', { property: 'og:url', content: url }],
        ['meta', { property: 'og:title', content: pageData.title }],
        ['meta', { property: 'og:description', content: pageData.description || DESCRIPTION }],
      ]
      // 首屏字标的字体提前下载,免得先用后备字体显示、再跳一下
      if (pageData.frontmatter.layout === 'home') {
        const font = assets.find((a) => /playfair-display-latin-500-normal.*\.woff2$/.test(a))
        if (font) head.push(['link', { rel: 'preload', href: font, as: 'font', type: 'font/woff2', crossorigin: '' }])
      }
      return head
    },
    // .research/ 是调研用的源码副本,不在 docs/ 下,本来就不会被扫到;这里排除的是 README 之类的站内说明
    srcExclude: ['**/README.md'],

    markdown: {
      codeTransformers: [{ postprocess: (html) => html.replace(/--shiki-(?:light|dark):#[0-9A-F]{6}/gi, (c) => CODE_COLORS[c.toUpperCase()] ?? c) }],
      lineNumbers: false,
      math: false,
      // 连按的键(⌃X k)不拆到两行,拆开了像两个独立的键。超过四个的是并列罗列,照常折行
      config(md) {
        const render = md.renderer.render.bind(md.renderer)
        md.renderer.render = (...args) =>
          render(...args).replace(/<kbd>[^<]*<\/kbd>(?: <kbd>[^<]*<\/kbd>)+/g, (run) =>
            run.split('<kbd>').length - 1 > 4 ? run : `<span class="keys">${run}</span>`,
          )
      },
    },

    themeConfig: {
      logo: '/logo.svg',
      siteTitle: 'Selena',

      nav: [
        { text: '功能', link: '/features' },
        { text: '使用文档', link: '/guide/', activeMatch: '^/guide/' },
        { text: '写插件', link: '/plugins/', activeMatch: '^/plugins/' },
      ],

      sidebar: {
        '/guide/': [
          {
            text: '开始',
            items: [
              { text: 'Selena 是什么', link: '/guide/' },
              { text: '安装与运行', link: '/guide/install' },
              { text: '登录与账号', link: '/guide/login' },
              { text: '节点 · 引擎 · 账号', link: '/guide/nodes' },
            ],
          },
          {
            text: 'AI 对话',
            items: [
              { text: '对话', link: '/guide/chat' },
              { text: '权限与安全确认', link: '/guide/permissions' },
              { text: '扩展:MCP、技能、子代理', link: '/guide/extensions' },
            ],
          },
          {
            text: '工作面',
            items: [
              { text: '项目与文件', link: '/guide/projects' },
              { text: '代码编辑器与语言服务', link: '/guide/editor' },
              { text: 'Git 面板', link: '/guide/git' },
              { text: '终端与预览', link: '/guide/terminal-preview' },
              { text: '键位', link: '/guide/keys' },
            ],
          },
          {
            text: '助理',
            items: [
              { text: '助理', link: '/guide/butler' },
              { text: '待办', link: '/guide/tasks' },
              { text: '计时与时间统计', link: '/guide/clock' },
            ],
          },
          {
            text: '更多',
            items: [
              { text: '皮肤', link: '/guide/skins' },
              { text: '设置总览', link: '/guide/settings' },
              { text: '数据与联网', link: '/guide/privacy' },
              { text: '常见问题', link: '/guide/faq' },
            ],
          },
        ],
        '/plugins/': [
          {
            text: '插件',
            items: [
              { text: '装插件与插件源', link: '/plugins/' },
              { text: '写 Selena 插件', link: '/plugins/develop' },
            ],
          },
        ],
      },

      socialLinks: REPO_URL ? [{ icon: 'github', link: REPO_URL }] : [],

      search: {
        provider: 'local',
        options: {
          translations: {
            button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
            modal: {
              noResultsText: '没有找到',
              resetButtonTitle: '清空',
              footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' },
            },
          },
        },
      },

      outline: { level: [2, 3], label: '本页目录' },
      docFooter: { prev: '上一页', next: '下一页' },
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色',
      darkModeSwitchTitle: '切换到深色',
      sidebarMenuLabel: '目录',
      returnToTopLabel: '回到顶部',
      notFound: { title: '页面不存在', quote: '这一页没有找到。', linkText: '回首页' },

      footer: {
        message: 'Apache License 2.0 · Powered by Claude(基于 Claude Agent SDK)。Selena 不是 Anthropic 的产品。',
        copyright: '',
      },
    },

    mermaid: {
      // 跟随站点明暗;具体配色在 theme/style.css 里不动,用 mermaid 自带的 default / dark
    },

    vite: {
      optimizeDeps: {
        // mermaid ≥11.17 依赖 CommonJS 的 fastdom;vitepress-plugin-mermaid 写死的预构建清单里没有它,
        // dev 模式下浏览器直接按 ESM 加载会抛 "does not provide an export named 'default'",整页白屏。
        // (build 走 Rollup 不受影响。)插件会把这里的 include 和它自己的清单合并。
        // 两个入口都要列:mermaid 同时 import 了 'fastdom' 和 'fastdom/extensions/fastdom-promised.js'。
        include: ['mermaid > fastdom', 'mermaid > fastdom/extensions/fastdom-promised.js'],
      },
    },
  }),
)
