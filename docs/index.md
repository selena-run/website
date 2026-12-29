---
layout: home
title: Selena — 和 AI 一起干活的桌面工作台

hero:
  name: Selena
  text: 和 AI 一起干活的桌面工作台
  tagline: 引擎默认是 Claude Code,本机也可以换成 Codex。左边是 AI 对话,右边是编辑器、Git 面板、终端和预览;另有一个助理,管待办和提醒。
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/install
    - theme: alt
      text: 功能一览
      link: /features
    - theme: alt
      text: 写插件
      link: /plugins/develop

highlights:
  - icon: chat
    title: 对话
    details: 多标签对话,每个标签对应一个项目目录。工具调用、权限卡、diff 和步骤清单按顺序显示在时间线上;可以中断、回退,5 小时额度用完后自动续跑。
    link: /guide/chat
    linkText: 对话
  - icon: workbench
    title: 编辑器、Git、终端
    details: Monaco 编辑器配 LSP 代码导航,magit 风格的 Git 面板,集成终端。dev server 启动后,预览面板会自动切过去。
    link: /guide/editor
    linkText: 工作面
  - icon: secretary
    title: 助理
    details: 另一个常驻的 AI,管待办、排期和提醒。到点时助理面板自动弹出,列出需要你关注的事。有独立的对话和长期记忆,能用哪些工具由权限档决定。
    link: /guide/butler
    linkText: 助理
  - icon: plugin
    title: 插件与皮肤
    details: 插件可以提供会话工具、设置页、助理的数据来源和命令策略,跑在独立进程里。皮肤也做成了插件,只带 CSS 和图片,不跑代码。
    link: /plugins/
    linkText: 插件
  - icon: shield
    title: 本地运行
    details: 没有自己的后端,没有遥测,数据存在本机。会联网的地方在文档里逐条列出;AI 的工具调用由主进程做权限判定。
    link: /guide/privacy
    linkText: 数据与联网
  - icon: nodes
    title: 节点与引擎
    details: 对话可以跑在本机,也可以放进一台 colima 虚拟机。引擎可选 Claude Code 或 Codex(Codex 目前只能在本机)。节点、引擎、账号三项分开配置。
    link: /guide/nodes
    linkText: 节点 · 引擎 · 账号

showcase:
  - kicker: 主对话
    title: 时间线上的工具调用与 diff
    body: Selena 把引擎返回的消息逐条渲染成时间线:读了哪些文件、跑了什么命令、改了哪几行。Claude Code 和 Codex 用同一套界面和权限卡。
    points:
      - 工具调用、diff、步骤清单可展开、可折叠
      - 有风险的操作会弹权限卡,可选只允许这一次、此类免问,或者写一句话让 AI 换个做法
      - 回答里的 mermaid、Graphviz、Vega-Lite、D2 和公式渲染成图
    shot: /screenshots/chat.png
    alt: 对话时间线:工具调用、diff 与步骤清单
    link: /guide/chat
  - kicker: Git 面板
    title: magit 风格的 Git 面板
    body: 按行暂存、提交、看日志、变基、推拉,大部分操作是单键。AI 改完的代码可以在这里逐块看过再提交。
    shot: /screenshots/git.png
    alt: magit 风格的 Git 面板
    link: /guide/git
  - kicker: 代码编辑器
    title: Monaco 与 LSP
    body: 右侧面板默认显示代码。跳转定义、查引用走 LSP;语言服务器在设置里安装,装在 Selena 自己的目录下,不改动全局环境。
    shot: /screenshots/editor.png
    alt: 代码编辑器与文件树
    link: /guide/editor
  - kicker: 助理
    title: 待办、排期与提醒
    body: 待办支持重复和「等别人」,AI 排期会跳过法定节假日。到点时助理面板自动弹出,列出要处理的事。助理有独立的对话和长期记忆,权限分三档:全权、只用自己的工具、只看不动。
    shot: /screenshots/butler.png
    alt: 助理面板
    link: /guide/butler
---

<FeatureGrid />

<FeatureShowcase />

<section class="home-section">
  <header v-reveal class="section-head">
    <p class="section-eyebrow">皮肤</p>
    <h2 class="section-title">皮肤也是<span class="grad-text">插件</span></h2>
    <p class="lead">Selena 只内置默认皮肤,别的皮肤是外观插件:一份 CSS 加图片,能换字体、图标、圆角、动效和助理面板的样子。下面的「倒影」「手账」就是两套外观插件,可以直接在 设置 → 插件管理 里装;开源仓库里还有一个外观插件样例 <code>plugins/public/hello-skin</code>。装好后在 设置 → 外观 → 风格包 里切换。截图都是「开发」布局、助理面板展开。</p>
  </header>
  <SkinStrip />
</section>

<section class="home-section">
  <header v-reveal class="section-head">
    <p class="section-eyebrow">快速开始</p>
    <h2 class="section-title">一行命令<span class="grad-text">安装</span></h2>
    <p class="lead">脚本会下载源码,在你的机器上构建并安装,重复运行就是更新。需要 Node.js ≥ 22.22.2、npm、git 和约 6 GB 磁盘空间。macOS(Apple Silicon)是主力平台,Linux 能跑。</p>
  </header>
  <div v-reveal class="home-terminal">
    <div class="home-terminal__inner">
      <div class="home-terminal__bar" aria-hidden="true"><i></i><i></i><i></i><span>selena — zsh</span></div>

```bash
curl -fsSL https://selena.run/install.sh | sh

# 国内网络:npm 和 Electron 走镜像
curl -fsSL https://selena.run/install.sh | sh -s -- --mirror
```

  </div>
  </div>
  <p class="lead">想先看脚本做了什么,可以直接打开 <a href="/install.sh" target="_blank" rel="noopener">install.sh</a>;想改代码,见 <a href="/guide/install#从源码跑">从源码跑</a>。<br>装好后按 <a href="/guide/login">登录与账号</a> 配置 Claude 订阅或 Anthropic 兼容网关。想用 Codex 的话,先在本机装好 <code>codex</code> 命令行,再建一个 Codex 引擎,见 <a href="/guide/nodes">节点 · 引擎 · 账号</a>。</p>
</section>

<section class="home-section">
  <div v-reveal class="home-cta">
    <h2>开始使用</h2>
    <p>安装步骤、账号配置和常见问题都在使用文档里。</p>
    <div class="home-cta__actions">
      <a class="primary" href="/guide/install">安装 Selena</a>
      <a class="secondary" href="/guide/">使用文档</a>
    </div>
  </div>
</section>
