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
