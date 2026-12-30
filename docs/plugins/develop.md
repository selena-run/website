---
description: 写一个 Selena 插件:清单、会话工具、设置页、助理数据来源、命令策略、外观插件和打包发布。
---

<!--
  自动生成,不要手改。来源:Selena 仓库(030525d6)的 PLUGINS.md。
  改内容请改 Selena 仓库里的 PLUGINS.md,然后在本站跑 npm run sync。
-->

::: info 这一页与 Selena 仓库同步
内容来自 Selena 源码仓库的 `PLUGINS.md`(版本 `030525d6`)。
:::

# 写 Selena 插件

插件能给 Selena 加:会话工具、设置页和卡片、助理的后台任务、「需要你关注」里的条目、镜像来的待办、
右侧面板里自己的标签、收紧型的命令策略……一共 30 种能力,分七类,外加一项横切的 `prompt`(下面「能力一览」)。其中**外观插件**只带 CSS 的一套皮,
不含代码(见「外观插件」)。

> **API 版本 0.1.7。** 清单里的 `engines.selena` 写你**最低**要哪一版:`^0.1.7`、`~0.1.7`、`0.1.7`、`>=0.1.7` 意思一样,
> 都是「0.1.7 或更新」,`*` 是不限。Selena 比它旧时不加载你的插件,在 设置 → 插件管理 里写明要更新 Selena;比它新时照常加载,
> 不用跟着 Selena 重新发版。
>
> 写多少:用得到的东西里最晚加的那个。`^0.1.0` 起步;外观插件(`skins` 段)`^0.1.1`;`usage.read` / `workcal.read` / `weather.read`
> `^0.1.2`;`foreground`、`evidence.imApps` `^0.1.3`;订阅 `screen.lock` `^0.1.4`;`ui.panel` / `project.read`、按钮的 `confirm` / `enableAt`、
> `weather.read` 的 `forecast` `^0.1.5`;`agent.read`、`agent.session`、`web.login`、工具 `info` 里的 `session` / `projectId`、`say` / `lanes` / `trend` / `steps` / `patch` / `pane` 块、
> 卡的 `picker` / `ask`、按钮的 `tone: 'link'` / `active` `^0.1.6`;面板 `glyph` 写内置图标的名字 `^0.1.7`。没有它也能用的,别抬最低版本,用 `?.` 调。
>
> 现在是 0.x 阶段,接口可能有破坏性变更。那种时候由 Selena 拦下受影响的插件并写明原因,清单里不用声明上限。

**只想给模型加几个工具、不要界面?** 那不需要 Selena 插件 —— 写一个普通的 MCP server(任何语言),
在 设置 → 扩展 里加上就行,门槛最低。Selena 插件适合要碰 Selena 自己的东西(待办、助理、设置页、权限卡)的场景。

## 五分钟跑起来

仓库里的 [`plugins/public/hello/`](https://github.com/selena-run/selena/tree/main/plugins/public/hello/) 是一个完整的插件,**不用构建**:一份清单 + 一个
CommonJS 文件。它登记一个只读会话工具 `greet`,再给自己开一页设置(改称呼)。

1. 打开 Selena → 设置 → 插件管理 → ⋯ →「**添加本地开发目录…**」,选中 `plugins/public/hello`。
2. 同意卡上列着它要的能力(`tools`、`ui.cards`)和联网出口(没有)→ 点「添加本地目录」。
3. 设置左栏多出「Hello」一页;对话里让模型「用 greet 问候一下」,它会调 `mcp__plugin_hello__greet`。
4. 改 `main.cjs` 存盘 —— 本地开发目录有文件监听,约半秒后 Selena 自己重启插件进程、重新加载。

想从这里起步:把整个目录拷走,改 `selena-plugin.json` 里的 `id` / `name`,再照下面的文档加能力。

## 插件是怎么跑的

```mermaid
flowchart LR
  subgraph MAIN[Selena 主进程]
    GATE[能力闸 按清单放行]
    CORE[会话 权限 待办 助理 设置]
  end
  subgraph HOST[插件进程 一个 Node 所有插件共用]
    P1[你的插件 activate ctx]
    P2[别的插件]
  end
  UI[窗口 只画声明式视图]
  P1 <-->|ctx 上的方法 = RPC| GATE
  P2 <--> GATE
  GATE --> CORE
  CORE --> UI
```

- 所有插件跑在**同一个插件进程**里(Electron 的 `utilityProcess`,Node 24)。它崩了只重启它自己,对话和窗口不受影响。
- 插件**不在窗口里跑**:界面由插件交「视图模型」(JSON),Selena 照着画,点击再交回插件。插件拿不到窗口、拿不到 `window.api`。
- `ctx` 上的每个方法都是一次到主进程的 RPC,主进程按清单里声明的能力放行;没声明的那一样在 `ctx` 上就是 `undefined`。
- **开、关、装、卸任何一个插件,都会把整个插件进程重启一次**(require 过的模块卸不干净,「关了其实还在跑」比「别的插件跟着重启」更坏)。
  所以 `activate` 要快、要能重入,状态要落盘。

### 信任模型:装了就是信任

和 VS Code 扩展一样:

- **能管住的**:Selena 自己的 API。没声明 `tasks.write` 就改不了待办,没声明 `prompt` 就往助理的提示里加不了字。
- **管不住的**:插件进程是一个完整的 Node,能读写用户能读写的文件、开子进程、连任何地址。
  清单里的 `egress`(联网出口)是**声明**,给用户看的,不是限制。
- 策略类能力(`bash.policy`、`askpass.provider`)**只能让权限更严**:接口里根本没有「放行」这种入口,多写的字段会被丢掉。

## 目录和清单

```
my-plugin/
  selena-plugin.json     清单(必须叫这个名字)
  main.cjs               入口,CommonJS(路径由清单的 main 指定)
  ...                    你的其它文件、node_modules(装的时候整个目录照拷)
```

`selena-plugin.json`:

```jsonc
{
  "id": "my-plugin",                       // 小写字母 / 数字 / -,字母开头,2~40 字符。全局唯一
  "name": "我的插件",                       // 设置页上显示的名字
  "version": "0.1.0",                      // x.y.z
  "description": "把你的日程放进待办。",     // 可选;一句话说它替用户做什么,40 字以内。列表、同意卡、市场都显示它
  "category": "work",                      // 可选;用途,设置页按它分组:work / dev / account / device / skin / sample,别的归「其他」
  "features": ["每 10 分钟同步一次日程。"],  // 可选;能做什么,一条一句,写在详情页
  "setup": ["在设置页登录你的账号。"],        // 可选;用之前要准备的(授权、要装的东西),详情页和同意卡都显示
  "engines": { "selena": "^0.1.0" },       // 最低要哪一版插件 API;x.y.z / ^x.y.z / ~x.y.z / >=x.y.z 意思一样,* 不限
  "main": "main.cjs",                      // 入口,插件目录里的相对路径,不能含 ..;外观插件不写
  "platforms": ["darwin", "linux"],        // 可选;不写 = 全平台。只认 darwin / linux / win32
  "requires": ["other-plugin"],            // 可选;依赖的插件 id(只管启用顺序和连带停用的提示)
  "capabilities": ["tools", "ui.cards"],   // 要用的能力,见下表;写了表外的名字整份清单判无效
  "egress": [                              // 会连哪些地址;每条 host / when / why 都必填,设置页原样列出;几种时机用 \n 分行
    // who(对面是谁)、via(怎么连到的,如「由 xx 命令行发出」)可选,写了更好懂。host 只写地址
    { "who": "示例日历", "host": "api.example.com", "when": "每 10 分钟后台同步", "why": "拉取你的日程" }
  ],
  "externalSchemes": [                     // 可选;ctx.openExternal 除 http(s) 外还要交给系统的协议,scheme / why 必填
    { "scheme": "myapp", "why": "「打开」按钮直接拉起桌面客户端,不经浏览器" }
  ],
  "mcpKey": "my_plugin",                   // 可选;会话工具的 MCP server 名,缺省 plugin_<id>(- 换 _)
  "agentModel": "opus",                    // 可选;agent.read 的会话、agent.session 新开的对话默认用 Opus,只认 "opus"。不写 = 前者跟「插件」那一格,后者跟用户平时的默认
  "webLogin": { "url": "https://sso.example.com/login", "domain": "example.com", "cookie": "token", "why": "读你的工单要登录。" } // 声明了 web.login 必填
}
```

`externalSchemes` 和 `egress` 不一样,它**是限制**:没声明的协议 `ctx.openExternal` 直接 reject。协议名只写名字(小写、不带冒号);
`http` / `https` 本来就能开,不用写;`file` / `javascript` / `data` 这类打开本机文件或脚本的,写了整份清单判无效。
同意卡上会列出它们(升级时只列新增的)。

说明分开写:`description` 只说它替用户做什么,授权、依赖、网址、实现方式放进 `features` / `setup` / `egress`。
列表里 `description` 最多显示两行。

清单有错时 Selena **一次列出全部错误**,写在设置 → 插件管理 里那一行上。

`engines.selena` 的写法像 npm,读法不一样:只取下限,`^0.1.0` 在 0.2.0 上照样加载。更早的 Selena(不认这条规矩的)按 npm 读,
`^0.1.0` 只认 0.1.x —— 所以写 `^x.y.z`,别写成光秃秃的 `x.y.z`,那在它们上面只认这一版。

## 入口:`activate(ctx)` / `deactivate()`

```js
// main.cjs
exports.activate = async (ctx) => {
  ctx.log.info('起来了', ctx.plugin.version)
  // ctx 上只有清单 capabilities 里声明过的那几样
}
exports.deactivate = async () => {
  // 清定时器、关子进程
}
```

| | 说明 |
|---|---|
| `activate(ctx)` | 可以是 async。**10 秒**内要回来,超时 / 抛错都算启动失败,原文显示在设置页上。慢的事(探测外部程序、首次同步)放到 activate 之后异步做 |
| `deactivate()` | 可选。停用 / 插件进程重启前调用,**2 秒**内要回来 |
| `ctx.onDispose(fn)` | 和 `deactivate` 一样的时机,按登记的逆序调用。两种写法用哪个都行 |

所有插件都有、不用声明能力的:

| `ctx.` | 说明 |
|---|---|
| `plugin` | `{ id, version, dir, capabilities }`。`dir` 是插件目录的绝对路径 |
| `storagePath` | `userData/plugin-data/<id>/`,你自己的落盘目录,已经建好。**卸载插件时不删**,重装回来还在 |
| `log.info / warn / error` | 写进 Selena 的运行日志(设置 → 日志),前缀 `[plugin:<id>]`。插件里的 `console.log` **不会**进日志(被丢弃),stderr 只在插件进程崩溃时作现场留一段 |
| `openExternal(url)` | 把地址交给系统打开。http(s) 随便开;别的协议要先在清单 `externalSchemes` 里声明。没声明、或者系统里没程序认领这个协议,都会 reject —— 要兜底就 catch 了退回 https |
| `onDispose(fn)` | 见上 |

### 几条运行期的规矩

- **运行期只 `require` Node 内置模块和你自己目录里的东西。** 插件目录会被整个拷到用户的 `userData/plugins/<id>/`,
  目录外的文件都不在。npm 依赖要么带上 `node_modules`,要么打包进入口文件(推荐,见「用 TypeScript 写」)。
- **不能 `require('electron')`**,插件进程里没有它。要开链接用 `ctx.openExternal`。
- **别往插件目录里写文件。** 本地开发目录有文件监听,写进去会把自己触发成一直重启;已安装的插件目录升级时会被整个替换。
  运行时数据一律写 `ctx.storagePath`,令牌之类写 `ctx.secrets`。
- **子进程**:直接用 `node:child_process`。插件进程退出时,你起的、还没退的子进程会被 Selena 收掉(先 SIGTERM,过一会儿还活着再补 SIGKILL;
  整个 Selena 退出时来不及补刀,只有 SIGTERM);
  但不 `detached` 的子进程再起的孙进程收不到 —— 要整棵收就用 `detached: true`,或者自己在 `deactivate` 里收。

## 能力一览

每一样的完整签名、限额、边界情况都写在 [`src/plugin-api/index.ts`](https://github.com/selena-run/selena/tree/main/src/plugin-api/index.ts) 的类型注释里,
那份是权威;下表是索引。

| 类 | 能力 | `ctx.` | 干什么 | 主要限额 |
|---|---|---|---|---|
| ① 工具 | `tools` | `tools` | 登记会话工具(JSON Schema),写权限卡上的人话,声明「取代哪些 MCP server」 | 见「会话工具和权限」 |
| ② 数据提供 | `tasks.mirror` | `mirror` | 把外部条目(日程、工单)镜像成待办;外部是真相源,标题 / 时间等字段在 Selena 里改不了 | 一批 ≤500 条,窗口 ≤62 天 |
| | `attention` | `attention` | 「需要你关注」里属于你的那几条(整份替换),条目上的按钮可以交回你处理 | ≤50 条,每条 ≤4 颗按钮 |
| | `evidence` | `evidence` | 给日结对账提供活动证据(「12:07 和 X 聊」);声明哪些 App 算 IM(`imApps`,时间线上记成「IM」一类、显示你给的名字) | 留 31 天 / 2000 条;现拉的那一路合计等 8 秒;IM 规则 ≤8 条 |
| | `foreground` | `foreground` | 回答活动采样器「此刻前台是哪个 App、浏览器开着哪一页(只给主机名 + 标题)、别的 App 的窗口标题是什么」。几个插件都登记时只问最后登记的那个;没有插件时其他 App 的时间记「没采到」。样例:[`plugins/public/foreground/`](https://github.com/selena-run/selena/tree/main/plugins/public/foreground/) | 每 20 秒问一次,核心最多等 100 秒(首次授权框);标题 ≤120 字 |
| | `inbox.propose` | `inbox` | 往「待裁决」提议候选待办,人点了「接受」才真建 | 一次 ≤20 条 |
| | `drafts` | `drafts` | 起草「等用户过目再发」的回复;用户按发送时交回你真发 | 正文 ≤2000 字 |
| ③ 核心服务 | `llm.ask` | `llm` | 问一次模型拿回文字:用用户在 设置 → 模型「插件」格选的账号和模型,花费进用量面板 | 缺省 60 秒,上限 180 秒;图 ≤3 张 |
| | `agent.read` | `agent` | 开一段只能看项目代码的 AI 会话:读文件、搜内容、看历史、比较两个提交。看的是已提交的版本;没有命令、没有网络、改不了东西。账号、模型、花费同 `llm.ask` 的「插件」格;用户能在 设置 → 模型 里给这个插件单独选模型;清单写 `"agentModel": "opus"` 把默认定成 Opus,账号没有 Opus 就 reject,不会换成小模型 | 缺省 5 分钟,上限 15 分钟;每插件同时 2 段 |
| | `agent.session` | `sessions` | 开一段用户看得见的对话,或往一段对话里发一句,让那里的 AI 接着做。只碰得到你自己开的、和调用过你工具的(工具 `run` 的 `info.session`),名单重启就没。发进去的话前面会标明是插件发的;它能做什么仍受那段对话自己的权限管。要结构化的结果就给它一个工具来交,收下后由你的代码核对。项目的对话跑在远程机器上时用不了。| 每小时 60 条,一条 ≤20000 字 |
| | `web.login` | `webLogin` | 弹一个登录网页的窗口,用户登完把清单 `webLogin` 点名的那一枚 cookie 给你。每次打开前先问用户;窗口只许停在 `webLogin.domain` 里,关掉就清空。值就是用户的登录凭据:存 `ctx.secrets`,别写进日志和界面 | 同时一个;10 分钟没登完回 `null` |
| | `tasks.read` | `tasks` | 读待办(宿主里有本地镜像,`snapshot()` 同步读) | — |
| | `tasks.write` | `tasks` | 改 / 建待办(和 Selena 自己的编辑走同一份校验);给镜像待办盖派生标签 | — |
| | `events` | `events` | 订阅核心事件:`tasks.changed`、`app.focus`、`screen.lock`(电脑锁屏 / 解锁,只有 macOS / Windows 有) | — |
| | `secrets` | `secrets` | 存取自己命名空间下的密文(和 Selena 的令牌同一个密钥盒) | 每插件 64 把,每把 64KB |
| | `terminal.open` | `terminal` | 在 Selena 里弹一个终端浮层跑一条命令,让人交互(登录、输验证码) | 每插件同时一路 |
| | `notify` | `notify` | 发一条通知(铃铛 + 可选系统横幅),节流、勿扰由核心统一管;带 `panel: { panelId, projectId }` 时,点横幅打开自己的面板 | 每插件每分钟 6 条 |
| | `usage.read` | `usage` | 读账号额度(5 小时 / 7 天 / 按模型的周额度),就是顶栏用量 pill 那几格 | 只读核心手里现成的那份,不替你发请求 |
| | `workcal.read` | `workcal` | 某天上不上班(法定节假日 + 调休 + 用户手动覆盖)和设置里的工作时间段 | — |
| | `weather.read` | `weather` | 今天天气 + 往后十几天的预报(`forecast`,可选字段),城市按 Selena 的设置(钉的城市 / IP 定位 + 隐私开关);会带出所在城市 | 核心缓存 30 分钟 |
| | `project.read` | (给 `panels` 用) | 面板的 `project` 上多出:在不在远程机器上、git remote(地址里的用户名和令牌已去掉)、项目在仓库里的哪个子目录。不给绝对路径 | 要和 `ui.panel` 一起声明才有用 |
| | `memory.feedback` | `memory` | 读「用户过去怎么裁决你提议的事」,拼进 `llm.ask` 的提示词 | 只给你自己提议过的 |
| ④ 界面 | `ui.cards` | `integration` | 设置页上的卡 / 自己占一页、待办详情里的一节、底部提示条 | 见「声明式界面」 |
| | `ui.panel` | `panels` | 在右侧面板里放自己的标签,一个项目一份:按项目自动出现、画卡、跑日志 | ≤4 个面板;见「右侧面板」 |
| | `ui.decorations` | `integration` | 待办行上的角标、周视图图层 | — |
| | `ui.actions` | `actions`、`integration` | 助理简报那排的快捷按钮(chip)、多选底栏的按钮 | 每插件 ≤4 颗 chip,文案超过 12 字截断 |
| ⑤ 策略 | `bash.policy` | `bashPolicy` | 收紧型命令策略:红线(命中就强制确认)、确认卡上加一句说明 | 各 ≤32 条 |
| | `askpass.provider` | `askpass` | 给命令插一个输入步骤(sudo 密码、MFA 码),值不经过插件 | ≤8 条 |
| | `account.provider` | `accounts` | 账号接入方式:网关的模型目录 / 用量怎么拉,登录框里多一个入口 | — |
| ⑥ 后台任务 | `jobs` | `jobs` | 助理后台任务(每 N 分钟 / 每天某时),去重、补跑、暂停由 Selena 做 | ≤8 条,单次 ≤10 分钟 |
| | `quitHook` | `onQuit` | 退出 Selena 时收拾会变成孤儿的东西(比如自己起的虚拟机) | 所有插件合计 10 秒 |
| ⑦ 外观 | `ui.skin` | — | 提供一套或几套皮(清单 `skins` 段);不调任何 API,只为让同意卡写明「会改整个界面」 | 见「外观插件」 |
| 横切 | `prompt` | `prompt` | 往助理的系统提示里固定位置加几行;原文在设置 → 插件管理 的插件详情页里公示 | ≤16 段,合计 4000 字 |

几条组合规则:`tasks.onChanged` 和订阅 `tasks.changed` 要同时声明 `tasks.read` + `events`;关注条目带 `taskId` 要声明 `tasks.read`。

## 外观插件

只有 CSS、文案和图片,没有 `main`、不起宿主进程。完整样例:[`plugins/public/hello-skin/`](https://github.com/selena-run/selena/tree/main/plugins/public/hello-skin/)。

```jsonc
{
  "id": "hello-skin",
  "name": "Hello 外观示例",
  "version": "0.1.0",
  "engines": { "selena": "^0.1.1" },
  "capabilities": ["ui.skin"],             // 外观插件只能声明这一个
  "egress": [],
  "skins": [
    {
      "id": "mint",                        // 皮的 id,不能和内置皮(selena)或别的插件的皮重名
      "name": "薄荷",                       // 设置 → 外观 → 风格包 里的按钮名
      "css": "skins/mint.css",             // 插件目录里的相对路径
      "modes": ["light", "dark"],          // 只做一态就只写一个,外观主题的另一档会置灰
      "bootBg": { "light": "#eef6f2", "dark": "#121b17" },  // 开机首帧的窗口底色,必须等于 CSS 里 --bg 的值
      "brand": { "tagline": "…" }          // 可选:字标、题注、问候语、助理抬头,缺的用 Selena 那份
    }
  ]
}
```

可选字段还有 `butlerShell`(`panel` / `console`)、`defaultDiffTheme`、`defaultIconTheme`、`diagramSketch`。

**加载闸。** 每次加载都检查 CSS,不过就不加载,设置 → 外观里写明是哪一条、第几行:

| 闸 | 规矩 |
|---|---|
| G1 | 每条规则的第一段选择器以 `:root` 开头、带 `[data-skin='<皮 id>']`(单引号) |
| G2 | 自己起的全局名带前缀:`@keyframes <id>-…`、`@font-face` 的 `font-family: <id>-…`、`@property --<id>-…` |
| G3 | `url()` 只许 `data:`;at-rule 只许 `@media` `@supports` `@keyframes` `@font-face` `@property`;解析不了也算 |
| G4 | 清单的 `bootBg` 等于 CSS 里 `--bg` 最终解出来的值(明暗两档分别算) |
| G5 | 跟随系统的深色块(`@media (prefers-color-scheme: dark)` 里的 `:not([data-theme='light'])`)和 `[data-theme='dark']` 那块一字不差 |
| G6 | 一份 CSS 不超过 4MB(字体、图片都内联成 `data:`,算在里面) |
| G7 | 清单字段在白名单里;皮的 id 不和内置皮、别的插件的皮重名(重名时后加载的那个不加载);CSS 文件存在且在插件目录里 |

**什么是稳定的。** 皮的接口是 CSS,而 `styles.css` 几乎每天在改,所以对外承诺只收在下面这几样上。
改动它们算破坏性变更,要升插件 API 版本,受影响的皮由 Selena 拦下:

| 稳定面 | 内容 |
|---|---|
| 锚点 token | 颜色 `--bg` `--panel` `--panel-alt` `--border` `--text` `--muted` `--icon` `--accent` `--accent-hover` `--accent-strong` `--accent-strong-hover` `--on-accent` `--danger` `--danger-hover` `--err` `--warn` `--ok` `--info` `--scm-add` `--scm-del` `--term-bg` `--brand-gold` `--brand-grad-a` `--brand-grad-c` `--wp-surface` `--wp-surface-alt`;形状 `--r-xs` `--r-sm` `--r-md` `--r-lg` `--r-xl` `--bw` `--elev-1` `--elev-2`;字 `--font-display`。其余两百多个 token 大多由它们派生(`--fill-1` `--hover` `--border-soft` `--accent-tint` 都是 `color-mix`),锚点一换自动跟 |
| 可选的 token 族 | `--code-*`(代码高亮)、`--mmd-*`(图表)、`--term-*`、`--font-ui` / `--font-mono`、`--fs-*`、`--tracking`、`--r-pill`、`--accent-ring`。不给就沿用 Selena 那份 |
| 助理抽屉 | 全部 `--butler-*`,见下面「助理抽屉」 |
| 程序读的 token | `--graph-curve`(`0` = 提交图的泳道画直线)。这个是 JS 读的,不是装饰。`--magit-row-h` 别改:虚拟滚动按写死的同一个数算,改了会错位 |
| magit 界面的角色色 | 写在 `:root[data-skin='x'] .magit { … }` 里:`--magit-heading` `--magit-branch` `--magit-remote` `--magit-tag` `--magit-here`/`-fg`(当前分支的底和字)`--magit-key` `--magit-bar` `--magit-tint`(当前段)`--magit-hunk`/`-cur` `--magit-add`/`-cur` `--magit-del`/`-cur` `--magit-cursor`/`-fg` `--magit-strip` `--magit-edge` `--magit-chip-r`。不给就从 `--accent` `--info` `--scm-*` 派生 |
| 图形槽位 | `data-glyph` 名字表、`data-slot` 表,见下面「图形槽位」 |
| 布局变体 | 清单的 `butlerShell`:`panel`(默认)/ `console` |
| 核心的 `@keyframes` 名 | 皮里可以直接 `animation: <核心的名字> …` 引用 |
| `<html>` 上的属性 | `data-skin` `data-theme` `data-platform` `data-motion` `data-deco` `data-wallpaper` `data-hanger*` `data-butler-state`,可以写进选择器 |

**其余的类名「能用、不保证」。** 写 `:root[data-skin='mint'] .titlebar { … }` 完全可以,但核心改名不另行通知 ——
升级 Selena 之后跑一次 `npm run skin -- check`,它会列出皮里用到、核心里已经没有的类名。

**助理抽屉。** 抽屉有自己的一套局部 token,不跟全局的走。要么一处都不碰(整套沿用 Selena 的抽屉配色,是完整的选择),
要么改全,改一半最难看:
- `--butler-*` 的颜色 token 全部重新赋值(`npm run skin -- check` 会列出漏了哪几个);
- 在 `:root[data-skin='<id>'] .butler-drawer` 里局部重定义 `--fill-1` `--hover` `--border-soft`(抽屉里卡片的底);
- 在 `.taskcheck` 上给 `--tc-line` `--tc-hi` `--tc-ok`(待办勾选框的圈线 / 高亮 / 完成勾)。

**图形槽位(换图标、换品牌图形)。** 每个图标的 `<svg>` 带 `data-glyph="<名字>"`,品牌标志 / 顶栏藤线 / 金币 / 助理头像
带 `data-slot="<名字>"`。名字表在 [`src/shared/glyph-slots.ts`](https://github.com/selena-run/selena/tree/main/src/shared/glyph-slots.ts),跟插件 API 版本走:加名字是兼容的,
改名、删名算破坏性变更。换法是藏掉原来的矢量子元素,在 `<svg>` 自己身上画图:

```css
/* 单色图标:mask + currentColor,仍然跟着字色走(悬停、禁用、深浅色都对) */
:root[data-skin='mint'] svg[data-glyph='gear'] > * { display: none; }
:root[data-skin='mint'] svg[data-glyph='gear'] {
  background: currentColor;
  mask: url("data:image/svg+xml,…") center / contain no-repeat;
}
/* 多色图形:background 直接放图。图里的颜色要写死 —— 图片里的 var(--…) 不解析,明暗两档不同就各给一张 */
:root[data-skin='mint'] svg[data-slot='brand-mark'] > * { display: none; }
:root[data-skin='mint'] svg[data-slot='brand-mark'] { background: url("data:image/svg+xml,…") center / contain no-repeat; }
```

- 图片里的 `shape-rendering="crispEdges"`(点阵风硬边)和 `fill-rule="evenodd"`(挖空)都会被尊重。
- 同一个槽位按状态画法不同的,状态在 `data-glyph-variant` 上:面板开关 `filled`、布局图标列出开着的面板、
  卡带 `open`、图钉 `on`。头像的落点在 `data-slot-variant`(`launcher` 标题栏 / `panel` 助理面板)。
- 用户给助理传了图片的话,头像槽位是 `<img>` 不是 `<svg>`,要换得用 `content: url(…)`。
- 没写换图规则的槽位保持 Selena 的矢量版,不会变成空白。

**停用 / 卸载。** 用户选的皮用不了时(插件停用、卸了、CSS 没过闸),界面按 Selena 显示,**存档里的选择不改**:
插件恢复后自动换回。设置 → 外观里写明原因。

**开发。** 设置 → 插件管理 → ⋯ →「添加本地开发目录」。改了 CSS 保存后,皮重新注入,不重启插件宿主。

**作者工具。** 在 Selena 仓库里跑:

```bash
npm run skin -- check <插件目录>            # 加载闸 G1–G7 + 闸不拦但会「安静地不对」的几样;--strict 时警告也算失败
npm run skin -- build <插件目录>            # src/ → 清单 skins[].css 写的那份产物
npm run skin -- dev   <插件目录>            # 盯着 src/,一改就重建 + 重跑加载闸;Selena 那边看到产物变了就重新注入
```

`check` 的加载闸和 Selena 加载时跑的是同一份代码,输出和设置页「用不了」那一行同一种写法。闸之外它还报:
- **对比度**(静态):同一条规则里既写了 `color` 又写了 `background` 的,代入这套皮的 token 求 WCAG 比值。Selena 自己在同一处就不达标的不算在皮头上;
- **助理抽屉就绪度**:上面那三条清单;
- **类名**:皮里用到、核心里已经找不到的(核心改了名,或者拼错了 —— 这些规则命中不了任何东西,也不报错);
- **槽位名**:`[data-glyph=…]` / `[data-slot=…]` 写了名字表里没有的;
- 皮里写死在使用处的字面值(不算错,只是这些值不跟明暗两态走)。

不是 `npx selena-skin`:这个仓库不发 npm 包,npx 在本地找不到同名命令时会去 npm 公共仓库下载一个同名的包来跑,那是别人能抢注的名字。

**字体、图片多的话用 `src/`。** 加载闸只许 `data:` 的 `url()`,手写几 MB 的 data URL 没法维护,所以可以这样放:

```text
my-skin/
  selena-plugin.json        skins[].css 写 "dist/<皮 id>.css"(产物)
  src/<皮 id>.css           你写的 CSS;url('./fonts/x.woff2') 这类相对路径构建时内联成 data:
  src/glyphs/<名字>.svg      可选:单色图标,每张生成一条 svg[data-glyph=<名字>] 的 mask 规则
  src/glyphs/<名字>@<变体>.svg  按 data-glyph-variant 区分的(变体里的空格写成 +)
  licenses/                 可选:字体等素材的许可文本,打包时带上
```

没有 `src/` 的插件(像 `hello-skin`)不需要构建,CSS 直接写在清单指的那个文件里。

**发到插件源。** 包里只有清单、产物 CSS、README 和 `licenses/`。`engines.selena` 写你核对过的那一版(`^x.y.z`)。
用了不保证的类名的皮要留意:核心改了类名,旧包在新 Selena 上不会报错,只会某处「安静地不对」,得自己跟着改了重新发。

**同意卡。** 声明了 `ui.skin` 的插件,安装时会多一句:「外观插件能改变整个界面的样子,包括权限确认卡上的文字和按钮。
只装你信任的来源。」—— 皮确实能改确认卡的样式,Selena 不为它留保护区。

## 会话工具和权限

```js
ctx.tools.register([
  {
    name: 'greet',                         // 模型看到的全名是 mcp__<mcpKey>__greet
    description: '向某人问好',
    inputSchema: { type: 'object', properties: { who: { type: 'string' } } },   // 原样交给模型
    class: 'read',
    run: async (input, { signal }) => ({ content: [{ type: 'text', text: `你好,${input.who}` }] })
  }
])
```

`class` 决定权限,**不写 = `write`**(失败方向是多问):

| `class` | 含义 | 权限 |
|---|---|---|
| `read` | 只读、无副作用 | 放行,可以「始终允许」 |
| `write` | 以用户的身份改外部系统 | **每次都弹确认卡**,没有「始终允许」,「允许所有操作」和狂飙模式都放不过;助理会话里默认不挂(`butler: true` 才挂,且只在她「全权」「只用自己的工具」两档) |
| `local` | 只动 Selena / 插件自己的数据,可逆 | 同 Selena 自己的本地工具 |

- `register` 是整份替换。会话是开始时取工具表的,换了只影响之后新开的会话。
- `run` 收到的 `signal` 在用户中止那次调用时会 abort。单次调用 30 秒超时。
- 返回值是 MCP `CallToolResult` 的子集:`text` 块,或 `image` 块(原始字节 / base64,Selena 认格式、缩尺寸,一次 ≤8 张)。
- `ctx.tools.describe(fn)`:写工具弹卡前问你一句人话(`{ title, summary }`),1.5 秒内要回;不给就显示原始参数。
- **登记了界面(`ui.cards`)的插件要自己 `integration.setState({ connected: true })`**,没连上时 Selena 不在会话里挂你的工具。只有工具、没登记界面的插件一直算连上。
- **远程会话(节点 / 虚拟机)里没有插件工具**:插件工具是本机进程内的代理,发不到远端。

## 声明式界面

插件不写 React,交的是视图模型;Selena 画、收输入、把点击交回 `runAction`。类型在
[`src/shared/integrations.ts`](https://github.com/selena-run/selena/tree/main/src/shared/integrations.ts)(`IntegDialog` / `IntegBlock`)。

```js
ctx.integration.register({
  name: 'Hello 示例',
  glyph: 'H',                                            // 一个字的标记
  settingsPage: {                                        // 可选:给了 name 就在设置左栏自己占一页
    name: 'Hello',
    index: [{ label: 'Hello 示例的称呼', anchor: 'name' }]   // 设置搜索的条目,anchor 对上 section 块的 anchor
  },
  settings: async () => card(),                          // 设置页上那张卡
  runAction: async (req) => {                            // 按钮 / 回车 / 刷新
    // req.actionId、req.values(表单值:字段名 → 值)、req.input(按钮自带的数据)
    return { kind: 'dialog', dialog: card() }            // 或 { kind: 'close', toast } / { kind: 'error', message }
  }
})
ctx.integration.setState({ connected: true })
```

- **卡是现画的**:每次都交一整张新卡,状态在插件里。用户正在填的值不会被你交回来的新卡冲掉(Selena 做三方合并)。
- **块**:`section`(分节 + 搜索锚点)、`note`(可带行内 `parts`)、`rows`、`code`、`field`(text / select / date / checkbox / number)、
  `search`、`choices`、`tabs`、`table`、`results`、`buttons`、`progress`、`image`(只收 `data:` 图)、`list`、`tags`、`drop`(拖放文件)。
  盯着一件正在进行的事用这几种:`say`(一句结论)、`lanes`(分段格子条:一段一批、一格一个)、`trend`(新旧两组数的对比曲线)、
  `steps`(步骤清单)、`patch`(一段代码或改动)。
- **切换**:`picker: { name, label, value, options }` 画在标题旁边,改了就回 `dialog.refresh`,值在 `values[name]` 里。
- **字段**:`refresh: true` 改了就以 `actionId: 'dialog.refresh'` 回你重算整张卡(联动、即时保存);`submitOnEnter: '<按钮 id>'` 回车 = 按那颗按钮。
- **按钮**:`tone`(primary / ghost / danger / link,link 没有框)、`active`(开关类按钮此刻开着)、`href`(直接开链接,不回插件)、`input`(随点击带回的数据)、`background: true`(后台跑、不锁整张卡)、
  `confirm: { text, label }`(按下后先在旁边展开这句话,再点一次才发出去)、`enableAt`(毫秒时间戳,到点之前不能按,按钮上走倒计时)。
- `runAction` 回 `{ kind: 'error', message }` 时这句话显示在卡上,用户填的值留着。
- 主进程按白名单**逐块重建**你交的东西再给窗口:类型不对的字段丢掉,认不出的块整块丢(丢了几块记进你的插件日志),
  字符串截长、列表封顶,按钮 `href` 只放 http / https / mailto。这样插件给错一个类型不会让设置页白屏 —— 但也意味着拼错的字段名只是不出现。

### 右侧面板

能力 `ui.panel`,要按 git remote 判断再加 `project.read`。面板画的是同一套块,另外能用 `log`(滚动日志)和 `ask`(贴底的一行输入)。

```js
const lines = new Map()                                  // 状态放在插件里,按面板实例 id 存
ctx.panels.register({
  id: 'release',                                         // 定了别改:用户关过哪个面板按它记
  title: '发布',
  glyph: 'rocket',                                       // 内置图标的名字,或者一个字、一个 emoji
  // 不写 = 每个项目都能手动打开,但不会自动出现。说不准就回 { unknown: '原因' },之后调 ctx.panels.recheck('release')
  appliesTo: (project) => project.remotes.some((r) => r.url.includes('gitlab.example.com')),
  render: (panel) => ({
    id: 'main',
    title: '发布',
    blocks: [
      { kind: 'note', text: lines.get(panel.id) ?? '还没开始' },
      { kind: 'log', id: 'build' },
      { kind: 'buttons', buttons: [{ id: 'go', label: '发布', tone: 'primary', confirm: { text: '发到线上?', label: '发' } }] }
    ]
  }),
  runAction: async (panel, actionId, { values, input }) => {
    panel.log('build').append('开始\n')                   // 可以断在任意位置,认 \r 和颜色
    lines.set(panel.id, '进行中')
    panel.refresh()
    return { kind: 'close', toast: '已开始' }
  },
  onShow: (panel) => {},                                 // 标签切到前面:在这里联网、开长连接
  onHide: (panel) => {},                                 // 切走、收起、切项目
  onClose: (panel) => {}                                 // 标签关了、项目关了、插件要停了
})
```

1. **`render` 不发网络请求**,只把内存里的状态摆出来;要联网在 `onShow` 或定时器里做,做完调 `panel.refresh()`。超过 5 秒算失败。
   同步的死循环更糟:所有插件共用一个进程,会一起卡住。
2. **`onHide` 之后默认该停掉轮询和长连接**;确实要继续的(比如正在发布)由你自己决定。
3. **动作的结果**:`dialog` 的 `id` 和面板那张卡相同就原地换,不同就弹窗;`close` 可带一句提示;`error` 显示原因。
4. **插件进程随时会整个重启**:任何一个插件启用、停用、升级都会触发。不能丢的状态自己落盘(`ctx.storagePath`)。
   `onClose` 里 `refresh` 和 `log` 已经无效;进程崩溃时不会调到 `onClose`。

- 项目所在的虚拟机 / 远程机器没连上、或 git 出错时,Selena 直接按「还不知道」处理,不来问 `appliesTo`。
- 在 Selena 外面用命令行改 remote,不会马上重判;切到那个项目时会。
- 有事要用户来看,用 `ctx.notify({ title, panel: { panelId: 'release', projectId: panel.project.id } })`,不能自己把面板弹出来。
  用户点系统横幅才打开:项目没打开会先打开,标签关过也会重新出现;插件停了、或那个项目判为不适用,落到插件详情页并写明原因。
  铃铛 里的那一条点了只算看过,不跳转(所有通知都这样),所以带 `panel` 的别把 `banner` 设成 false。
- `pane: { title, blocks }` 占满面板剩下的高度,里面只能放 `steps` / `trend` / `patch`。面板矮了它自己缩,再矮整块不出,
  所以非看不可的东西别只放在这里。曲线没有数的时刻填 `null`,别填 0。一块最多 24 条,放不下时在这一格里滚。
- `ask: { action, placeholder }`:回车把那句话交给 `runAction`,在 `input.text` 里。动作要很快返回,要跑很久的先记下来、做完再 `panel.refresh()`。
- `glyph` 能写的名字:`rocket` `branch` `chat` `clock` `image` `layers` `list` `search`,跟着外观变样。别的只留第一个字。
- 卡的 `buttons` 固定在面板底部。用来切换内容的几颗一直都给、用不了的写 `disabled`,位置就不会变。
- 日志每条留最近 5000 行 / 2MB,每秒最多收 2MB,一个面板最多 4 条;被丢掉的会写明。

## 加载来源、安装和数据位置

| 来源 | 怎么来 | 位置 | 默认 |
|---|---|---|---|
| 本地开发目录 | 设置 → 插件管理 → ⋯ →「添加本地开发目录…」 | 原地,不拷;**有文件监听,改了自动重载** | 添加时开 |
| 插件源(市场) | 设置 → 插件管理 → ⋯ →「插件源…」里加一个 https 的 `index.json` 地址(最多 20 个;公共包默认带官网的 `https://selena.run/registry/v1/index.json`),然后在插件列表里点安装;包按索引里写的 sha256 核对,对不上一个字节都不落盘 | 同「已安装」 | 安装时开 |
| 已安装 | 设置 → 插件管理 → ⋯ →「从目录安装…」(整个目录照拷,`.git` 除外)或「从 .tgz 安装…」(`npm pack` 打的 `package/` 前缀也认) | `userData/plugins/<id>/` | 安装时开 |
| 自带 | 随安装包;带哪几个由打包时的发行配置定(`scripts/package.sh --profile=<文件>`,格式见 `scripts/stage-distribution.mjs` 文件头);公共包用 `scripts/profiles/public.json`,一个不带 | 安装包的 `Contents/Resources/plugins/` | 开 |

- 同一个 id 出现在几处,只加载一份:有本地开发目录就用它;否则先挑这台能跑的(清单、最低版本、平台都对得上),再挑版本高的,
  版本一样用已安装的。插件管理里只列在用的那份;没在用的写在它详情页的「另一份」:在哪、版本多少、为什么没用,
  已安装的那份可以在那里卸掉。
- 安装 / 升级前弹同意卡:列能力和联网出口;**升级时只列新增的那几条**。
- 卸载只删它在 `userData/plugins/` 下的那个目录;`userData/plugin-data/<id>/` 和 `plugin-secrets.json` 里你那一桶留着,重装回来还在。
- 起不来时不会默默消失:设置页那一行写原因(清单无效 / 需要更新 Selena / 平台不符 / 缺依赖 / activate 抛错,带原文)。
- 安全模式:用环境变量 `SELENA_NO_PLUGINS=1` 启动 Selena,整个插件系统不加载。

## 用 TypeScript 写

插件 API 目前**不发 npm 包**,类型就是 Selena 源码里的 [`src/plugin-api/index.ts`](https://github.com/selena-run/selena/tree/main/src/plugin-api/index.ts)(它再引用 `src/shared/` 里的几份)。
它只有类型,运行期什么都不用引:`ctx` 是插件进程注入的。

- **免构建(hello 的做法)**:CommonJS + 文件头 `// @ts-check` + JSDoc 引类型,编辑器里照样有补全和检查:

  ```js
  /** @typedef {import('<selena 源码>/src/plugin-api').PluginContext} PluginContext */
  /** @param {PluginContext} ctx */
  exports.activate = (ctx) => { /* … */ }
  ```

- **TypeScript + 打包**:`import type` 引上面那份类型,再用 esbuild 把源码和 npm 依赖打成一个 CJS 文件:

  ```bash
  npx esbuild src/index.ts --bundle --platform=node --format=cjs --target=node22 --outfile=dist/main.cjs
  ```

  清单里 `"main": "dist/main.cjs"`。在 Selena 仓库里写插件的话,`node scripts/build-plugins.mjs <id>` 做的就是这件事
  (外加两道边界检查:不许 import `electron` 和 `src/main`)。

## 测试和调试

- **单测**:不用起 Selena,手搓一个只带你声明的那几样的假 `ctx`,直接调 `activate` 和你登记的回调。
  [`plugins/public/hello/hello.test.ts`](https://github.com/selena-run/selena/tree/main/plugins/public/hello/hello.test.ts) 是现成的样子。
- **日志**:`ctx.log` → 设置 → 日志,按 `[plugin:<id>]` 筛。
- **插件进程的状态**:设置 → 插件管理 底部:在不在运行、崩溃次数、上次意外退出的退出码和 stderr 尾巴;「重启插件进程」手动重来。pid 在每个插件的详情页「技术信息」里。
  60 秒内连崩 3 次就停止自动重启,等人点。
- **看它贡献了什么**:设置 → 插件管理 → 点名字进详情页:能做什么、用之前、会连哪里、能用到 Selena 的;它此刻登记的会话工具及读写分类、加进助理提示的原文、权限策略;最后是「技术信息」(版本、来源、目录、能力 id)。

## 现在做不到的

- 插件 JS 进窗口 / 自己画 React 界面(只有声明式视图)。
- 插件之间互相调用(v0 没有运行期互调;要共享状态走核心契约,比如镜像待办、事件)。
- 键位 / 默认快捷键、标题栏按钮。
- 远程会话(节点 / 虚拟机)里用插件工具。
- 不经插件源、直接贴一个包的 URL 安装(要装网上的包,得先把它所在的索引加成插件源)。
