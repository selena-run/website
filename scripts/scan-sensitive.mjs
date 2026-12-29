#!/usr/bin/env node
// 发布前的敏感信息扫描:命中数必须为零,否则退出码 1。
//
// 词表**不放在本仓库里**(词表本身就列着要防的名字),从外部文件读:
//   SELENA_SCAN_PATTERNS  主词表,默认仓库根下的 .scan-patterns.txt(已在 .gitignore,可以是软链)
//   SCAN_EXTRA            可选,追加词表(同格式),可以用 : 分隔多个
// 格式:一行一条正则,不区分大小写;# 开头是注释,空行忽略。
//
// 另外内置一条:私网 IPv4(10/8、172.16/12、192.168/16)。
//
// 扫描范围:docs/(含 .vitepress 源码,不含 cache/dist)、scripts/、README、package.json,
// 以及构建产物 docs/.vitepress/dist/(存在时)。只扫文本文件;插件源里的 .tgz 解开来扫;截图要人工过目。
//
// 用法:npm run scan

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tgzEntries } from './tgz.mjs'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const mainList = process.env.SELENA_SCAN_PATTERNS ?? join(ROOT, '.scan-patterns.txt')
const extraLists = (process.env.SCAN_EXTRA ?? '').split(':').filter(Boolean)

function readPatterns(file) {
  return readFileSync(file, 'utf8')
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => l.trim() && !l.trimStart().startsWith('#'))
}

if (!existsSync(mainList)) {
  console.error(`✗ 找不到词表:${mainList}\n  用 SELENA_SCAN_PATTERNS=<路径> 指定。没有词表就不算扫过。`)
  process.exit(2)
}

const sources = [...readPatterns(mainList), ...extraLists.flatMap(readPatterns)]
const PRIVATE_IP = String.raw`\b(10\.\d{1,3}|172\.(1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b`
sources.push(PRIVATE_IP)

// Kindle 看板走 USB 线,电脑和 Kindle 两头固定是这两个地址(越狱工具 USBNetwork 的默认值),不是谁的内网。
const USB_NET = /\b192\.168\.2\.[12]\b/g

const patterns = []
for (const src of sources) {
  try {
    patterns.push({ src, re: new RegExp(src, 'i') })
  } catch (e) {
    console.error(`✗ 正则写错了:${src}\n  ${e.message}`)
    process.exit(2)
  }
}

const TEXT_EXT = new Set(['.md', '.vue', '.ts', '.mts', '.js', '.mjs', '.cjs', '.css', '.json', '.svg', '.html', '.txt', '.yml', '.yaml', '.xml'])
const SKIP_DIRS = new Set(['node_modules', '.git', '.research', 'cache'])

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    const st = statSync(p)
    if (st.isDirectory()) {
      if (SKIP_DIRS.has(name)) continue
      yield* walk(p)
    } else if (/\.timestamp-\d+-[0-9a-f]+\.mjs$/.test(name)) {
      // Vite 打包配置时的临时文件(含本机绝对路径),正常加载完即删;进程被中途杀掉会残留。已在 .gitignore。
      continue
    } else if (TEXT_EXT.has(extname(name).toLowerCase()) || name === 'README' || name.endsWith('.tgz')) {
      yield p
    }
  }
}

/** 一个文件要扫的文本:普通文件就是它自己,.tgz 是里面的每个文本文件。内嵌字体的 base64 去掉,随机字母会撞上词表。 */
function* texts(f) {
  if (!f.endsWith('.tgz')) return yield [relative(ROOT, f), readFileSync(f, 'utf8')]
  for (const e of tgzEntries(f)) {
    if (!TEXT_EXT.has(extname(e.name).toLowerCase())) continue
    yield [`${relative(ROOT, f)}!${e.name}`, e.body.toString('utf8').replace(/;base64,[A-Za-z0-9+/=]+/g, ';base64,')]
  }
}

const roots = ['docs', 'scripts', 'README.md', 'package.json', '.gitignore'].map((r) => join(ROOT, r)).filter(existsSync)
let files = 0
let hits = 0
for (const r of roots) {
  const list = statSync(r).isDirectory() ? walk(r) : [r]
  for (const f of list) {
    const registry = f.includes('/registry/')
    for (const [name, body] of texts(f)) {
      files++
      body.split('\n').forEach((raw, i) => {
        const line = registry ? raw.replace(USB_NET, '') : raw
        for (const { src, re } of patterns) {
          const m = line.match(re)
          if (m) {
            hits++
            const at = Math.max(0, (m.index ?? 0) - 30)
            console.log(`${name}:${i + 1}  [${src === PRIVATE_IP ? '私网 IP' : '词表'}]  …${line.slice(at, at + 90).trim()}…`)
          }
        }
      })
    }
  }
}

const distNote = existsSync(join(ROOT, 'docs/.vitepress/dist')) ? '(含构建产物 dist/)' : '(没有 dist/,先 npm run build 再扫一遍更稳)'
if (hits > 0) {
  console.error(`\n✗ ${hits} 处命中,扫了 ${files} 个文件 ${distNote}`)
  process.exit(1)
}
console.log(`✓ 0 命中:${patterns.length} 条规则 × ${files} 个文件 ${distNote}`)
