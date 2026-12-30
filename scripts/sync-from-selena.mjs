#!/usr/bin/env node
// 把 Selena 仓库里「对外公开」的那份插件文档同步成站点页面 docs/plugins/develop.md。
//
// 为什么用脚本而不是手抄:PLUGINS.md 还在频繁改(插件化方案正在推进),手抄的那份迟早和仓库对不上,
// 而文档站上一份过期的 API 说明比没有更糟。
//
// 来源取一个**提交**,不读工作区:工作区里可能有还没定稿的改动。要换来源:
//   SELENA_REPO=/path/to/selena   (默认 ../selena)
//   SELENA_REF=<分支或提交>        (默认 opensource)
//
// 用法:npm run sync

import { execFileSync } from 'node:child_process'
import { writeFileSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '..')
const repo = resolve(root, process.env.SELENA_REPO ?? '../selena')
const ref = process.env.SELENA_REF ?? 'opensource'

// 公开仓库地址和站点配置用同一个常量(docs/.vitepress/config.mts 的 REPO_URL),这里读出来而不是再写一份。
const cfg = readFileSync(join(root, 'docs/.vitepress/config.mts'), 'utf8')
const repoUrl = (cfg.match(/export const REPO_URL = '([^']*)'/) ?? [])[1] ?? ''

function git(...args) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' })
}

let src
let sha
try {
  sha = git('rev-parse', '--short', ref).trim()
  src = git('show', `${ref}:PLUGINS.md`)
} catch (err) {
  console.error(`读不到 ${repo} 的 ${ref}:PLUGINS.md —— 检查 SELENA_REPO / SELENA_REF。\n${err.message}`)
  process.exit(1)
}

// 1) 第一行标题换成站点里的标题(侧边栏已经叫「写 Selena 插件」)
src = src.replace(/^# .*\n/, '# 写 Selena 插件\n')

// 2) 仓库内相对链接:有公开仓库地址就指过去,没有就降成代码样式的路径(不留会 404 的链接)
let rewritten = 0
src = src.replace(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/g, (_m, p) => {
  rewritten++
  return repoUrl ? `](${repoUrl.replace(/\/$/, '')}/tree/main/${p.replace(/^\.\//, '')})` : `](#仓库路径-${encodeURIComponent(p)})`
})
if (!repoUrl) {
  // 没有仓库地址时,把 [文字](#仓库路径-xxx) 整个改成「文字(仓库里的 `xxx`)」
  src = src.replace(/\[([^\]]+)\]\(#仓库路径-([^)]+)\)/g, (_m, text, enc) => {
    const p = decodeURIComponent(enc)
    return text.includes(p.replace(/\/$/, '')) ? `\`${p}\`` : `${text}(仓库里的 \`${p}\`)`
  })
}

// 3) 站点不用 emoji:已知的几个换成文字,其余的直接去掉(连带后面的空格)。
//    只认「默认以 emoji 显示」的字符和带 VS16(U+FE0F)的字符,⌘ ⇧ → © 这类文本符号不受影响。
const EMOJI_WORDS = { '🔔': '铃铛', '📌': '置顶' }
let deEmoji = 0
src = src.replace(/(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\uFE0F? ?/gu, (m) => {
  deEmoji++
  const ch = m.replace(/[\uFE0F ]/g, '')
  // 换成文字时保留原来的空格;直接去掉时连空格一起去
  return EMOJI_WORDS[ch] ? EMOJI_WORDS[ch] + (m.endsWith(' ') ? ' ' : '') : ''
})

const banner = `---
description: 写一个 Selena 插件:清单、会话工具、设置页、助理数据来源、命令策略、外观插件和打包发布。
---

<!--
  自动生成,不要手改。来源:Selena 仓库(${sha})的 PLUGINS.md。
  改内容请改 Selena 仓库里的 PLUGINS.md,然后在本站跑 npm run sync。
-->

::: info 这一页与 Selena 仓库同步
内容来自 Selena 源码仓库的 \`PLUGINS.md\`(版本 \`${sha}\`)。
:::

`

const out = join(root, 'docs/plugins/develop.md')
writeFileSync(out, banner + src)
console.log(`已写 ${out}(来源 ${ref}@${sha},改写相对链接 ${rewritten} 处,去掉 emoji ${deEmoji} 处,公开仓库地址:${repoUrl || '未设置'})`)
