---
layout: home
title: Selena — AI 桌面工作台
titleTemplate: false

hero:
  text: AI 桌面工作台
  tagline: <span class="nowrap">支持 AI 编程、</span><span class="nowrap">日程管理</span><span class="nowrap">和 AI 助理</span><span class="hero-note"><span class="nowrap">快捷键兼顾现代编辑器</span><span class="nowrap">和 Emacs 用户的习惯</span></span>
  actions:
    - theme: brand
      text: 下载
      link: '#download'
    - theme: alt
      text: 功能一览
      link: /features
    - theme: alt
      text: 写插件
      link: /plugins/develop

highlights:
  - icon: shield
    title: 权限分级
    details: 常规操作直接执行,有风险的先弹权限卡问你,红线命令在任何模式下都拦。判定在主进程里做,每次都写进审计日志。
    link: /guide/permissions
    linkText: 权限与安全
  - icon: nodes
    title: 节点与引擎
    details: 引擎可选 Claude Code 或 Codex。两种都能跑在本机,也能放进一台 colima 虚拟机,和你的电脑隔开。节点、引擎、账号三项分开配置。
    link: /guide/nodes
    linkText: 节点 · 引擎 · 账号
  - icon: disk
    title: 数据在本机
    details: 没有自己的后端,没有遥测,对话、待办和设置都存在本机。会联网的地方在文档里逐条列出。
    link: /guide/privacy
    linkText: 数据与联网

basics:
  - title: 对话
    body: 读了哪些文件、跑了什么命令、改了哪几行,逐条列在时间线上。有风险的操作先弹权限卡,改什么写在卡上,按 y 或 n 就行。
    shot: permission
    alt: 对话里弹出的权限卡,写着要改哪个文件、改哪几行
    link: /guide/chat
  - title: 编辑器、终端与预览
    body: 编辑器是 Monaco,跳转定义、查引用走 LSP。底部是集成终端;dev server 启动后,预览面板会自动切过去。
    shot: editor
    alt: 代码编辑器与文件树
    link: /guide/editor

showcase:
  - kicker: 键盘
    title: Emacs 一套,系统快捷键一套
    body: 两套键位同时有,不用切换。mac 上 ⌃ 和 ⌥ 归 Emacs:前缀键照 Spacemacs 排,停一下弹出 which-key 提示面板,Git 用 magit 的键和菜单,找文件、搜内容用 helm。⌘ 归系统习惯,新建、关闭、保存、查找都是平常的键。
    points:
      - 前缀键 ⌥M 相当于 SPC:p f 找文件、/ 搜项目、g s 开 magit
      - M-x、⌃X 前缀、kill-ring、多光标、键盘宏、avy 跳转都有
      - ⌘T 新对话、⌘W 关掉、⌘S 保存、⌘F 查找、⌘1…9 切换,和别的 mac 应用一样
      - 权限卡、待办、文件树也是单键操作,全部键位可以改
    shots:
      - { label: which-key, name: whichkey, alt: 按下前缀键后弹出的提示面板 }
      - { label: magit, name: git, alt: magit 风格的 Git 面板 }
      - { label: helm, name: helm-ag, alt: 在项目里搜索 coupon,按文件列出命中 }
    link: /guide/keys
  - kicker: 助理
    title: 替你记着,也替你盯着
    body: 按 ⌘. 叫出助理,说一句就能记待办、约提醒、翻以前的对话。要长期关注的事交代一次就行,到点她自己去办,或者来提醒你。
    points:
      - 待办到点时面板自己弹出来,每条都能就地处理
      - 「每个工作日 9:30 把昨天的进展和今天要做的事理一遍」,这样的话说一次就行
      - 「工作时间里连续 10 分钟没在计时就提醒我」,也可以按情况触发
      - 有独立的对话和长期记忆;权限分三档:全权、只用自己的工具、只看不动
    shots:
      - { label: 助理面板, name: butler, alt: 助理面板:需要你关注、今天的事、待裁决 }
      - { label: 交给她盯的事, name: rules, alt: 设置里的规矩清单 }
    link: /guide/butler
  - kicker: 待办
    title: 估时、排期,按 GTD 收口
    body: 记下来、估多久、排到哪天、在等谁,都在一个面板里。看板按天算出排了多少、还剩多少;AI 排期给的是草案,你点头才生效。
    points:
      - 一行录入:写方案 !A ~3h +结账改版 @周二 ^周四
      - 一件事可以跨几天;重复的做完自动排下一次;等别人的到点提醒你催
      - 每条都能计时,估的和实际花的放在一起看
      - 会议靠日历插件接进来,接上后和待办一起算当天的容量
    shots:
      - { label: 排期看板, name: board, alt: 排期看板:待排、周一到周五,每天的容量条 }
      - { label: 清单, name: tasks, alt: 待办清单和右边的时间栏 }
    link: /guide/tasks
  - kicker: 插件
    title: 缺什么,写个插件加上
    body: 插件能给对话加工具,加设置页,把外部系统的事项同步成待办,给助理加后台任务和提醒,也能换掉整套外观。插件跑在独立进程里,崩了不影响对话。
    points:
      - 官方插件源里有倒影和手账两套外观、Kindle 看板、前台应用记录
      - 也可以从本地目录、.tgz 或你自己的插件源安装
    shots:
      - { label: 插件管理, name: plugins, alt: 设置里的插件管理:已安装和可安装的插件 }
    link: /plugins/
---

<FeatureShowcase />

<HomeBasics />

<FeatureGrid />

<section class="home-section">
  <header v-reveal class="section-head">
    <p class="section-eyebrow">皮肤</p>
    <h2 class="section-title">皮肤也是<span class="grad-text">插件</span></h2>
    <p class="lead">Selena 只内置默认皮肤,别的皮肤是外观插件:一份 CSS 加图片,能换字体、图标、圆角、动效和助理面板的样子。下面的「倒影」「手账」就是两套外观插件,可以直接在 设置 → 插件管理 里装;开源仓库里还有一个外观插件样例 <code>plugins/public/hello-skin</code>。装好后在 设置 → 外观 → 风格包 里切换。本页其他截图用的都是「倒影」的深色。</p>
  </header>
  <SkinStrip />
</section>

<section id="download" class="home-section">
  <header v-reveal class="section-head">
    <p class="section-eyebrow">下载</p>
    <h2 class="section-title">下载<span class="grad-text">安装包</span></h2>
    <p class="lead">macOS 安装包没有 Apple 的签名证书,第一次打开会被系统拦一下,放行步骤见 <a href="/guide/install#第一次打开被系统拦住">安装与运行</a>。官方插件源已经配好,装完在 设置 → 插件管理 里挑。</p>
  </header>
  <DownloadGrid />
</section>

<section class="home-section">
  <header v-reveal class="section-head">
    <p class="section-eyebrow">从源码安装</p>
    <h2 class="section-title">一行命令<span class="grad-text">安装</span></h2>
    <p class="lead">脚本会下载源码,在你的机器上构建并安装,重复运行就是更新。需要 Node.js ≥ 22.22.2、npm、git 和约 6 GB 磁盘空间。macOS(Apple Silicon)是主力平台,Linux 能跑。</p>
  </header>
  <div v-reveal class="home-terminal">
    <div class="home-terminal__inner">
      <div class="home-terminal__bar" aria-hidden="true"><i></i><i></i><i></i><span>selena — zsh</span></div>

```bash
curl -fsSL https://selena.run/install.sh | sh
```

<p class="home-terminal__or">国内网络用这一条,npm 和 Electron 走镜像:</p>

```bash
curl -fsSL https://selena.run/install.sh | sh -s -- --mirror
```

  </div>
  </div>
  <p class="lead">想先看脚本做了什么,可以直接打开 <a href="/install.sh" target="_blank" rel="noopener">install.sh</a>;想改代码,见 <a href="/guide/install#从源码跑">从源码跑</a>。<br>装好后按 <a href="/guide/login">登录与账号</a> 配置 API key、Anthropic 兼容网关或 Claude 订阅。想用 Codex 的话,先装好 <code>codex</code> 命令行,在 设置 → 模型 里登录或填 key,见 <a href="/guide/nodes">节点 · 引擎 · 账号</a>。</p>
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
