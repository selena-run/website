// 截图的地址和尺寸。清单由 `npm run images` 生成,不手改。
import { withBase } from 'vitepress'
import manifest from './shots.json'

const SMALL = 1440

export interface ShotAttrs {
  src: string
  srcset: string
  /** 原宽的那张,点开放大时用 */
  full: string
  width: number
  height: number
}

/** 没有这张图时返回 null(<Shot> 会显示「截图待补」)。 */
export function shotAttrs(name: string): ShotAttrs | null {
  const m = (manifest as Record<string, { width: number; height: number }>)[name]
  if (!m) return null
  const full = withBase(`/screenshots/${name}.webp`)
  const small = withBase(`/screenshots/${name}-${SMALL}.webp`)
  return { src: small, full, srcset: `${small} ${SMALL}w, ${full} ${m.width}w`, width: m.width, height: m.height }
}

/** 下好并解码一张图。鼠标移到按钮上就先叫一次,点的时候多半已经好了。 */
const loads = new Map<string, Promise<void>>()
export function loadShot(name: string, sizes: string): Promise<void> {
  const a = shotAttrs(name)
  if (!a) return Promise.resolve()
  let p = loads.get(name)
  if (!p) {
    const img = new Image()
    img.sizes = sizes
    img.srcset = a.srcset
    p = img.decode().catch(() => {
      loads.delete(name) // 没下成的下次再试
    })
    loads.set(name, p)
  }
  return p
}
