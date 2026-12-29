// v-reveal:元素滚进视口时淡入上浮一次。
// 只在客户端挂载时才加 .reveal(先隐藏),所以 SSR 出来的 HTML、没开 JS 的情况下内容都是直接可见的。
// prefers-reduced-motion 时什么都不做。错开延迟用元素自己的 --delay。
import type { Directive } from 'vue'

let io: IntersectionObserver | null = null

function observer() {
  if (!io) {
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in')
            io!.unobserve(e.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
    )
  }
  return io
}

export const reveal: Directive<HTMLElement> = {
  mounted(el) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.classList.add('reveal')
    observer().observe(el)
  },
  unmounted(el) {
    io?.unobserve(el)
  },
  getSSRProps() {
    return {}
  },
}
