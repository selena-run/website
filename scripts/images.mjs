#!/usr/bin/env node
// 把截图原图(scripts/shots/png/*.png)转成站点用的 WebP,并生成分享图。
//
//   docs/public/screenshots/<名字>.webp        原宽
//   docs/public/screenshots/<名字>-1440.webp   1440 宽
//   docs/.vitepress/theme/shots.json           每张图的宽高,<Shot> 用它写 width / height / srcset
//   docs/public/og.jpg                         分享链接时的预览图,1200×630(不用 WebP,部分抓取器不认)
//
// 产物都进仓库:CI 只构建站点,不转图。换了截图就重跑一次;原图比产物旧的跳过,--force 全部重转。
//
// 用法:npm run images

import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)))
const SRC = join(ROOT, 'scripts/shots/png')
const OUT = join(ROOT, 'docs/public/screenshots')
const MANIFEST = join(ROOT, 'docs/.vitepress/theme/shots.json')
const SMALL = 1440
const FORCE = process.argv.includes('--force')
const webp = { quality: 85, effort: 4, smartSubsample: true }

mkdirSync(OUT, { recursive: true })
const names = readdirSync(SRC).filter((f) => f.endsWith('.png')).map((f) => basename(f, '.png')).sort()
if (!names.length) throw new Error(`${SRC} 里没有 PNG`)

// 原图删掉之后,旧的 WebP 跟着清
const keep = new Set(names.flatMap((n) => [`${n}.webp`, `${n}-${SMALL}.webp`]))
if (existsSync(OUT)) for (const f of readdirSync(OUT)) if (!keep.has(f)) rmSync(join(OUT, f))

const kb = (p) => Math.round(statSync(p).size / 1024)
const mtime = (p) => (existsSync(p) ? statSync(p).mtimeMs : 0)
const manifest = {}
async function convert(n) {
  const src = join(SRC, `${n}.png`)
  const { width, height } = await sharp(src).metadata()
  if (width <= SMALL) throw new Error(`${n}.png 只有 ${width} 宽,要大于 ${SMALL}`)
  const full = join(OUT, `${n}.webp`)
  const small = join(OUT, `${n}-${SMALL}.webp`)
  manifest[n] = { width, height }
  if (!FORCE && Math.min(mtime(full), mtime(small)) > mtime(src)) return
  await Promise.all([
    sharp(src).webp(webp).toFile(full),
    sharp(src).resize({ width: SMALL }).webp(webp).toFile(small),
  ])
  console.log(`${n.padEnd(18)} ${width}×${height}  PNG ${kb(src)} KB → ${kb(full)} / ${kb(small)} KB`)
}
const queue = [...names]
await Promise.all(Array.from({ length: 3 }, async () => { while (queue.length) await convert(queue.shift()) }))
writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(names.map((n) => [n, manifest[n]])), null, 2) + '\n')

// 分享图:深紫渐变底,主界面(深色)居中,下沿裁掉
const W = 1200
const H = 630
const SHOT_W = 1040
const TOP = 64
const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#6d45c9"/><stop offset=".5" stop-color="#4330a6"/><stop offset="1" stop-color="#1e1b4b"/>
    </linearGradient>
    <radialGradient id="r" cx=".85" cy="0" r=".7">
      <stop offset="0" stop-color="#fbe3a6" stop-opacity=".45"/><stop offset="1" stop-color="#fbe3a6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#g)"/><rect width="100%" height="100%" fill="url(#r)"/>
</svg>`)
const shot = await sharp(join(SRC, 'main.png'))
  .resize({ width: SHOT_W })
  .extract({ left: 0, top: 0, width: SHOT_W, height: H - TOP })
  .toBuffer()
const og = join(ROOT, 'docs/public/og.jpg')
await sharp(bg).composite([{ input: shot, left: (W - SHOT_W) / 2, top: TOP }]).jpeg({ quality: 86, mozjpeg: true }).toFile(og)
console.log(`og.jpg             ${W}×${H}  ${kb(og)} KB`)
