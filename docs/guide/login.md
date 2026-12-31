---
description: 给 Selena 接上 API key、兼容网关、Claude 订阅或 Codex 账号,管理多个账号,选模型和用心程度,看用量。
---

# 登录与账号

Selena **不经手你的 Claude 账号密码**,也不设置 `ANTHROPIC_API_KEY` 环境变量。默认引擎 Claude Code 有两种接法;使用 Codex 见[下文](#使用-codex)。

## 方式一:API key 或网关

在 <span class="ui-path">设置 → 模型 → 引擎和账号</span> 点「＋ 添加账号」,填服务地址和密钥。Anthropic 官方 API key 的服务地址填 `https://api.anthropic.com`;用网关就填网关给的地址(要兼容 Anthropic 接口)。密钥加密保存在本机。

## 方式二:Claude 订阅

1. 第一次启动时弹出的登录框给你一条**带好路径的** `claude auth login` 命令 —— 它指向 Selena 自带的 `claude` 二进制,并把凭据目录设到 Selena 自己的数据目录里。
2. 复制到**你自己的终端**里跑,按提示在浏览器里完成登录。
3. 回到 Selena,点「我已登录,继续」。

凭据和对话记录都放在 `<userData>/claude-home`,**不读、不写**你系统里的 `~/.claude`。之前用 Claude Code 攒下的记录可以迁过来。

::: warning 条款
Anthropic 要求第三方应用使用 API key。用订阅登录可能不被允许,账号可能因此受限,请先阅读[当前条款](https://code.claude.com/docs/en/legal-and-compliance)。
:::

## 使用 Codex

先安装 OpenAI 的 `codex` 命令行,再在 <span class="ui-path">设置 → 模型 → 引擎和账号</span> 的 **Codex** 下面添加账号。可以用 OpenAI API key、网关或 ChatGPT 登录,填写方法见 [Codex 的账号](./nodes#codex-的账号)。

::: warning 条款与地区
- OpenAI 允许本地或开源应用使用 Codex 的 ChatGPT 登录,但**不允许用于商业服务或托管服务**,详见[官方说明](https://learn.chatgpt.com/docs/app-server)的 Auth endpoints 一节。
- OpenAI 只在[支持的国家和地区](https://developers.openai.com/api/docs/supported-countries)提供 API 服务。在列表之外访问,账号可能被封禁或暂停。
:::

## 管理多个账号

<span class="ui-path">设置 → 模型 → 引擎和账号</span> 按引擎列出账号。在某个引擎下面点「＋ 添加账号」,加的就是给这个引擎用的:

| 类型 | 说明 |
|---|---|
| 官方登录 | Claude 或 ChatGPT 账号。一台电脑上每个引擎只有一份;虚拟机里的节点要在那台机器里自己登录一次 |
| API key / 网关 | 填服务地址和密钥。加一次,本机和虚拟机里的节点都能选它 |

选中的那个是这个引擎的默认账号,没单独选过账号的项目用它。「设为默认引擎」决定新项目用哪个引擎。Codex 的账号见 [Codex 的账号](./nodes#codex-的账号)。

「账号」决定烧谁的额度,和「在哪台机器上跑」「用什么跑」是三件独立的事,见 [节点 · 引擎 · 账号](./nodes)。

插件也能往登录框里加别的登录方式(会显示成「或者用插件提供的登录方式:」),见 [插件](../plugins/)。

## 模型与用心程度

| 操作 | 键 |
|---|---|
| 选模型 | <kbd>⌥M</kbd> <kbd>m</kbd> <kbd>m</kbd> |
| 调用心程度 | <kbd>⌥M</kbd> <kbd>m</kbd> <kbd>e</kbd> |

用心程度六档:**轻快 / 适中 / 仔细(默认)/ 更仔细 / 尽力 / 极致**,越往后想得越久、花的额度越多。

<span class="ui-path">设置 → 模型 → 各处用哪个模型</span> 能给不同用途分别指定模型:主对话、助理、建议卡片等。对话里临时选的模型优先于这里的默认值。

## 用量

顶栏的用量药丸显示 **5 小时**和 **7 天**两个窗口的用量,点开看详情;完整报告在 <span class="ui-path">设置 → 用量</span>。金额按 API 价目表折算,**只供参考,不是账单**。
