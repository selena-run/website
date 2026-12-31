---
description: Selena 的数据存在哪、会访问哪些外部服务、密钥怎么保存。没有自己的后端,没有遥测。
---

# 隐私与数据

**Selena 没有自己的后端服务器。** 你的对话、待办、记忆、设置都存在本机;没有账号体系,没有遥测上报。

## 数据存在哪

所有数据在 Electron 的用户数据目录(下文写作 `<userData>`):

| 平台 | 路径 |
|---|---|
| macOS | `~/Library/Application Support/selena/` |
| Linux | `~/.config/selena/` |
| Windows | `%APPDATA%\selena\` |

从源码以开发模式运行(`npm run dev`)时,目录名是 `selena-dev`,和正式版的数据互不干扰;要让开发实例用正式数据,跑 `npm run dev:live`。

主要内容:

| 路径 | 是什么 |
|---|---|
| `claude-home/` | AI 引擎的配置根:登录凭据、对话记录(JSONL)、检查点。**不读写**你系统里的 `~/.claude` |
| `projects.json` | 项目列表 |
| `tasks.json`、`task-sched.json` | 待办与排期 |
| `butler.json`、`butler-log.json` | 助理的设置与对话 |
| `memory.json` | 长期记忆 |
| `episodic.db` | 对话历史的本机索引(供助理回忆) |
| `learned-skills/`、`skills-plugin/`、`commands-plugin/` | 沉淀的技能、你自己的技能、斜杠命令 |
| `mcp.json`、`hooks.json`、`tool-policy.json` | 扩展配置 |
| `model-config.json`、`harnesses.json` | 账号 / 网关、节点配置 |
| `activity/` | 活动采样(仅 macOS,保留 30 天,见下文) |
| `lsp/` | 语言服务器 |
| `logs.jsonl`、`crash.log`、`diagnostics/` | 日志与诊断 |
| `usage-ledger.json` | 用量记账 |

## 密钥

API 密钥、MCP 密钥、你交给助理的密钥都**加密**后存盘,加密密钥交给系统的安全存储(macOS 钥匙串 / Linux keyring / Windows DPAPI)。系统安全存储不可用时,需要保存密钥的功能会直接告诉你「开不了」,而不是明文存盘。

自签名打包的 macOS 版首次启动时会弹钥匙串授权框,这是正常的。

## 活动采样(macOS)

macOS 上每 20 秒记录一次:前台应用名、浏览器当前标签页的**域名**、窗口标题。用于[活动时间线和对账](./clock#活动时间线-macos)。

- 存在 `<userData>/activity/YYYY-MM-DD.jsonl`,保留 30 天;
- 不存网址路径,不存页面正文;
- 不上传。

::: warning
当前版本**没有关闭活动采样的开关**。介意的话,可以定期清空 `<userData>/activity/` 目录,或在 Linux / Windows 上使用(这两个平台不采样)。
:::

## 会联网的地方

Selena 本身不收集你的数据,但下面这些功能会访问外部服务。如实列出:

| 用途 | 访问哪里 | 什么时候 |
|---|---|---|
| AI 对话 | 使用 Claude Code 时是 Anthropic API,使用 Codex 时是 OpenAI;配置了网关就访问网关 | 每次对话 |
| 查 Claude 用量 | Anthropic API | 用订阅登录时,刷新顶栏用量的时候 |
| 法定节假日 | holiday-cn 数据(jsDelivr / GitHub raw) | 每周检查一次 |
| 天气、城市定位 | 中国天气网、太平洋网络 IP 定位、sojson 天气接口 | 新标签页显示天气时 |
| IP 定位 | ipwho.is | 每日灵感 / 天气定位 |
| 新标签页资讯 | 量子位、InfoQ、Anthropic 新闻、GitHub | 新标签页显示资讯时 |
| 语言服务器下载 | GitHub、HashiCorp 发布页,以及 npm / 各语言工具链的源 | 你在设置里点安装时 |
| 远程节点安装 | npm 镜像(npmmirror / npmjs)、阿里云镜像 | 新建 colima 节点时 |
| d2 图标 | icons.terrastruct.com | 渲染带图标的 d2 图时 |
| 语音输入 | 火山引擎语音识别 | 你配置并使用语音输入时 |
| 插件市场 | selena.run 上的公共插件源,以及你自己添加的插件源 | 打开插件管理时读插件列表;你点安装或更新时下载插件包 |

此外,AI 在对话里执行的命令、你装的 MCP 服务器和插件,会按它们自己的逻辑联网 —— 这部分由[权限](./permissions)和[插件信任模型](../plugins/#信任模型)管着。

## 想彻底删除

退出 Selena,删掉 `<userData>` 整个目录即可。
