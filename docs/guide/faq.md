---
description: 关于 Selena 的常见问题:和 Claude Code 的关系、费用、平台支持、隔离与安全、插件。
---

# 常见问题

## Selena 和 Claude Code 是什么关系?

Selena 默认的引擎是 Anthropic 官方的 Claude Agent SDK(SDK 里带着 Claude Code 的运行时),在它上面做了一整套桌面界面、权限分级、助理和待办。也可以换成 OpenAI 的 Codex 命令行当引擎,见 [节点 · 引擎 · 账号](./nodes)。Selena 是独立的开源项目,**不是 Anthropic 或 OpenAI 的产品**,也不是 Claude Code 或 Codex 的官方客户端。

## 要花钱吗?

Selena 本身免费开源(Apache License 2.0)。AI 的用量走你自己的 API key、网关或 Claude 订阅(用 Codex 的话是 OpenAI 的 API key 或 Codex 自己的登录),见 [登录与账号](./login)。Anthropic 要求第三方应用使用 API key。用订阅登录可能不被允许,账号可能因此受限,请先阅读[当前条款](https://code.claude.com/docs/en/legal-and-compliance)。

## 有安装包吗?

有,见[下载安装包](./install#下载安装包)。macOS 安装包没有 Apple 的签名证书,第一次打开要手动放行;介意的话可以用[安装脚本](./install#用脚本安装)在本机构建。

## 支持哪些平台?

macOS(Apple Silicon)是主力平台;Linux 能跑(开发和自动化测试就在 Linux 上);Windows 有打包配置但没测过,还没有安装包。

## 会读写我的 `~/.claude` 吗?

不会。Selena 的 AI 引擎用的配置根是 `<userData>/claude-home`,和你系统里的 Claude Code 完全分开。想把 Claude Code 里的 MCP 服务器、子代理、斜杠命令、hooks 拿过来,在 [扩展](./extensions) 页里点「从 Claude Code 同步」。

## AI 会不会乱删文件?

默认的「放手做」模式下,常规操作(读文件、改项目里的文件……)不问你;**有风险的操作**(`npm install`、写到项目外、`git push`、`rm -rf`、`sudo`……)会弹权限卡;一小撮**红线**命令(比如 `rm -rf /`)在任何模式下都直接拦下。觉得不放心就换「谨慎」模式。详见 [权限与安全](./permissions)。

想彻底隔离,可以把 AI 放进一台虚拟机里跑,见 [节点](./nodes)。

## 我在权限卡上按 Esc 怎么没反应?

故意的。权限卡上 Esc 不做任何事,拒绝请按 <kbd>n</kbd> 或点「拒绝」,见 [权限与安全](./permissions)。

## 对话历史不见了?

先看 <span class="ui-path">设置 → 节点 → 本机的会话记录目录</span>。如果你是从源码 `npm run dev` 跑的,开发实例用的是独立的 `selena-dev` 目录,和正式版数据不共享;要用正式数据跑 `npm run dev:live`。

## 额度用完了怎么办?

5 小时额度用完时,Selena 会等额度恢复后**自动接着跑**,不用你守着,见 [对话](./chat)。

## 助理会不会自作主张?

助理默认是「全权(不打扰)」—— 交给她的事她直接做完再汇报,但仍然拦着灾难命令。可以在 <span class="ui-path">设置 → 助理 → 助理的权限</span> 里降到「只用自己的工具」或「只看不动」,见 [助理](./butler#权限档)。她想记下的长期记忆要你过目才生效。

## 能接日历、聊天工具吗?

Selena 核心不连任何日历或聊天工具。这类集成由[插件](../plugins/)提供 —— 可以自己写,也可以装别人写的。

## 插件安全吗?

**装了就是信任**。插件进程是完整的 Node,能做你能做的任何事;Selena 能管住的只是它对 Selena 自己 API 的调用。只装信得过来源的插件,见 [插件](../plugins/#信任模型)。

## 插件把 Selena 搞坏了?

用 `SELENA_NO_PLUGINS=1` 启动,整个插件系统不加载,再去设置里把那个插件关掉或卸载。

## 会收集我的数据吗?

没有遥测,没有自己的后端。但有些功能会访问外部服务(天气、节假日、资讯、语言服务器下载……),以及 macOS 上有本机活动采样,完整清单见 [隐私与数据](./privacy)。
