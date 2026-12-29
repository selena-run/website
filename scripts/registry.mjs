#!/usr/bin/env node
// 官方插件源(docs/public/registry/v1/)的维护脚本。线上地址:https://selena.run/registry/v1/index.json
//
//   node scripts/registry.mjs add <目录>   把一批打好的包并进来:<目录> 里是 *.tgz 和 index-entries.json
//   node scripts/registry.mjs check        核对索引和包(部署前 CI 也跑)
//
// 两条规矩:
//   · 发布过的包不改。客户端按索引里的 sha256 核对,换了内容却不换版本号,正在用旧索引的人会装失败。
//     要改就升版本号,旧版本留着。
//   · 索引由脚本写,不手改。sha256、大小、能力、联网出口都来自打包那一趟的 index-entries.json。

import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { tgzEntries } from './tgz.mjs'

const DIR = resolve(fileURLToPath(new URL('../docs/public/registry/v1', import.meta.url)))
const INDEX = join(DIR, 'index.json')
const FILE_RE = /^[a-z0-9][a-z0-9.-]*\.tgz$/

const sha256 = (file) => createHash('sha256').update(readFileSync(file)).digest('hex')
const readIndex = () => (existsSync(INDEX) ? JSON.parse(readFileSync(INDEX, 'utf8')) : { schema: 1, name: 'Selena 公共插件源', plugins: [] })

/** 一个包的问题,没有就是空数组。 */
function packageProblems(id, v, dir) {
  const at = `${id} ${v.version}`
  if (!FILE_RE.test(v.url ?? '')) return [`${at}:url 要是同目录下的文件名,现在是 ${v.url}`]
  const file = join(dir, v.url)
  if (!existsSync(file)) return [`${at}:缺包 ${v.url}`]
  if (sha256(file) !== v.sha256) return [`${at}:sha256 和包对不上`]
  const out = []
  const bytes = readFileSync(file)
  if (v.size !== bytes.length) out.push(`${at}:size 写的是 ${v.size},包是 ${bytes.length}`)
  let manifest = null
  for (const e of tgzEntries(file)) {
    if (e.uid || e.gid || e.uname || e.gname) out.push(`${at}:包里带着打包机器的用户信息(${e.name})`)
    if (e.name !== `${id}/` && !e.name.startsWith(`${id}/`)) out.push(`${at}:包里的 ${e.name} 不在 ${id}/ 下`)
    if (/(^|\/)(\._|\.DS_Store$)/.test(e.name)) out.push(`${at}:包里混进了 ${e.name}`)
    if (e.name === `${id}/selena-plugin.json`) manifest = JSON.parse(e.body.toString('utf8'))
  }
  if (!manifest) out.push(`${at}:包里没有 ${id}/selena-plugin.json`)
  else {
    const same = (what, a, b) => {
      if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${at}:${what} 和包里的清单对不上`)
    }
    same('id', id, manifest.id)
    same('version', v.version, manifest.version)
    same('engines', v.engines?.selena, manifest.engines?.selena)
    same('capabilities', [...(v.capabilities ?? [])].sort(), [...(manifest.capabilities ?? [])].sort())
    same('egress', (v.egress ?? []).map((e) => e.host).sort(), (manifest.egress ?? []).map((e) => e.host).sort())
  }
  return out
}

function check() {
  const index = readIndex()
  const problems = index.schema === 1 ? [] : [`schema 要是 1,现在是 ${index.schema}`]
  const used = new Set(['index.json'])
  let count = 0
  for (const p of index.plugins) {
    if (index.plugins.filter((q) => q.id === p.id).length > 1) problems.push(`${p.id} 写了不止一条`)
    if (new Set(p.versions.map((v) => v.version)).size !== p.versions.length) problems.push(`${p.id} 有重复的版本`)
    for (const v of p.versions) {
      count++
      used.add(v.url)
      problems.push(...packageProblems(p.id, v, DIR))
    }
  }
  for (const f of readdirSync(DIR)) if (!used.has(f)) problems.push(`${f} 没有写进索引`)
  if (problems.length) {
    console.error(problems.map((p) => `✗ ${p}`).join('\n'))
    process.exit(1)
  }
  console.log(`✓ 插件源:${index.plugins.length} 个插件,${count} 个包,都对得上`)
}

function add(from) {
  const entries = JSON.parse(readFileSync(join(from, 'index-entries.json'), 'utf8')).plugins
  const index = readIndex()
  const copies = []
  const problems = []
  for (const entry of entries) {
    const old = index.plugins.find((p) => p.id === entry.id)
    const versions = [...(old?.versions ?? [])]
    for (const v of entry.versions) {
      const had = versions.find((o) => o.version === v.version)
      if (had?.sha256 === v.sha256) continue
      if (had) {
        problems.push(`${entry.id} ${v.version} 已经发布过,内容不一样。升版本号再打包`)
        continue
      }
      problems.push(...packageProblems(entry.id, v, from))
      versions.unshift(v)
      copies.push(v.url)
    }
    const next = { ...entry, versions }
    if (old) index.plugins[index.plugins.indexOf(old)] = next
    else index.plugins.push(next)
  }
  if (problems.length) {
    console.error(problems.map((p) => `✗ ${p}`).join('\n'))
    process.exit(1)
  }
  mkdirSync(DIR, { recursive: true })
  for (const f of copies) copyFileSync(join(from, f), join(DIR, f))
  writeFileSync(INDEX, JSON.stringify(index, null, 2) + '\n')
  console.log(copies.length ? `✓ 加了 ${copies.join('、')}` : '没有新版本')
  check()
}

const [cmd, arg] = process.argv.slice(2)
if (cmd === 'check') check()
else if (cmd === 'add' && arg) add(resolve(arg))
else {
  console.error('用法:node scripts/registry.mjs add <目录> | check')
  process.exit(2)
}
