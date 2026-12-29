# 节点 · 引擎 · 账号

一段对话由三件**互相独立**的事决定:

| 轴 | 回答的问题 | 现在有什么 |
|---|---|---|
| **节点** | 在哪台机器上跑 agent? | 本机;或一台 colima 虚拟机 |
| **引擎** | 用什么跑? | Claude Code;本机还可以用 Codex |
| **账号** | 烧谁的额度? | 订阅 / 网关 / API key,同一台节点上能换 |

判断一句话说的是不是「节点」:能把它换成「那台机器」的,就是节点。

```mermaid
flowchart LR
  subgraph S["Selena(控制面)"]
    UI["界面 / 权限卡 / 助理"]
  end
  UI --> L["本机"]
  UI --> V["colima 虚拟机"]
  L --> CC1["引擎:Claude Code"]
  L --> CX["引擎:Codex"]
  V --> CC2["引擎:Claude Code"]
  CC1 --> A1["Claude 账号"]
  CC2 --> A2["Claude 账号"]
  CX --> A3["Codex(OpenAI)账号"]
```

## 引擎:Claude Code 与 Codex

- **Claude Code**:默认引擎,走 Claude Agent SDK,`claude` 随 Selena 一起装好。本机和虚拟机都能跑。
- **Codex**:走 OpenAI Codex 命令行的 `codex app-server`。Selena **不带** Codex,要你自己装,从 `PATH` 里找;最低版本 0.179.0,太旧会提示升级(`npm i -g @openai/codex@latest` 或 `brew upgrade codex`)。**目前只能建在本机**,虚拟机里还只能跑 Claude Code。

两种引擎用同一套界面:时间线、权限卡、红线拦截、待裁决都一样。权限卡由 Selena 自己判定,不依赖引擎自己的审批模式。

Codex 目前的限制:

- 没有回退和分叉,那两个按钮在 Codex 的对话里不出现。
- 顶栏用量药丸还不按引擎分,Codex 对话里显示的仍是 Claude 账号那份。
- 只读命令(`cat`、`head` 之类)也会弹权限卡,比 Claude Code 多问几次。
- 助理还是用 Claude 跑。
- Codex 会照它自己的习惯读写你系统里的 `~/.codex`(信任目录、插件同步等),和你自己在终端里跑 codex 一样。

Cursor 还没接上。

### Codex 的账号

<span class="ui-path">设置 → 模型</span> 里「+ 新建账号」,「给谁用」选 **Codex(OpenAI)**,类型二选一:

| 类型 | 说明 |
|---|---|
| API key / 网关 | 服务地址填 `https://api.openai.com/v1`(带 `/v1`),再填 key。走自建网关的话,网关要支持 Responses 接口。key 只放进 Codex 子进程的环境变量,不写进 `~/.codex` |
| Codex 自己的登录 | 先在终端里跑 `codex login`,登录态由 Codex 自己存在 `~/.codex/auth.json`。这条路目前验证得比 API key 少 |

Codex 引擎的账号下拉里只列 Codex 账号,Claude Code 引擎只列 Claude 账号。

辅助功能(给对话起标题、建议卡片、AI 排期这类一次性问答)跟着所在对话的引擎走;不属于哪段对话的(比如排期),跟「新项目默认」那台节点的引擎。

## 为什么要把 agent 放进虚拟机

本机节点最省事。把 agent 放进一台 **colima 虚拟机**的好处是隔离:AI 在 VM 里跑命令、装依赖、删文件,碰不到你宿主机上的东西。Selena 在宿主机上照样给你完整的界面(文件树、Git、终端、预览、权限卡),界面看不出两者的差别 —— 节点缺哪样能力,界面会相应降级并告诉你。

## 设置 → 连接 → 节点

- **本机 Claude Code** 是内建节点,删不掉。
- 「+ 新建节点」:填 id 和名字,选引擎。
  - 选 Codex:表单里当场检查本机有没有装 `codex`、版本够不够。
  - 选 Claude Code 才能勾「跑在一台 colima VM 里」,再填 colima profile 和本地端口。
- **「建这台 VM」向导**,五步:
  1. 看家伙(检查本机有没有 colima 等工具)
  2. 起 VM
  3. 装 VM 里的运行时
  4. 装执行节点
  5. 在 VM 里登录 Claude(把 code 粘回来,5 分钟内有效)
- 每个节点还能设:
  - **宿主执行通道**:允许这台节点请宿主机执行命令(比如在宿主机上跑一遍测试)
  - **它能给什么**:节点的能力表
  - **git 凭据**:转发 ssh-agent 或用 token
  - 删掉这台节点
- 页面底部还有「本机的会话记录目录」。

远程节点用哪个账号,由那台 VM 自己的登录状态决定。

## 项目跟着节点走

项目工具条最左边的项目药丸显示这个项目**在哪台节点、哪个目录**。点开能:

- 切换节点 / 目录;
- 把项目迁到别的节点,或者迁回本机;
- 「连一下试试」检查连通性。

切到另一种引擎时(比如从 Claude Code 切到 Codex),两边的会话记录格式不通用,原来的记录**留在原处、不搬**,切回去还能看到。

::: info 远程项目里的限制
插件提供的会话工具在远程节点的对话里用不了。
:::
