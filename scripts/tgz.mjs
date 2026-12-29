// 读一个 .tgz:逐条给出 { name, uid, gid, uname, gname, body }。只认 tar 的基本格式,够看插件包用。

import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'

const text = (buf) => buf.toString('utf8').replace(/\0[\s\S]*$/, '').trim()
const octal = (buf) => parseInt(text(buf) || '0', 8)

export function* tgzEntries(file) {
  const tar = gunzipSync(readFileSync(file))
  for (let at = 0; at + 512 <= tar.length; ) {
    const h = tar.subarray(at, at + 512)
    if (h.every((b) => b === 0)) return // 结尾的空块
    const size = octal(h.subarray(124, 136))
    const prefix = text(h.subarray(345, 500))
    yield {
      name: (prefix ? prefix + '/' : '') + text(h.subarray(0, 100)),
      uid: octal(h.subarray(108, 116)),
      gid: octal(h.subarray(116, 124)),
      uname: text(h.subarray(265, 297)),
      gname: text(h.subarray(297, 329)),
      body: tar.subarray(at + 512, at + 512 + size)
    }
    at += 512 + Math.ceil(size / 512) * 512
  }
}
