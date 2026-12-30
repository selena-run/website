// Safari(26 起)按页面顶边的颜色给自己的工具栏上色,但只在加载时取一次:切到浅色后,工具栏还停在深色。
// 导航栏消失再出现时它会重新取,所以切换的同时藏两帧,和整页换色混在一起,看不出来。
// (Safari 27 用真鼠标点实测:改 theme-color、visibility、临时放一条固定的色条都不起作用。)
export function syncSafariToolbar() {
  if (!navigator.vendor.startsWith('Apple')) return
  const root = document.documentElement
  let dark = root.classList.contains('dark')
  new MutationObserver(() => {
    const now = root.classList.contains('dark')
    if (now === dark) return
    dark = now
    const nav = document.querySelector<HTMLElement>('.VPNav')
    if (!nav) return
    const focused = document.activeElement as HTMLElement | null
    nav.style.display = 'none'
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        nav.style.display = ''
        // 藏起来会丢键盘焦点,还给刚才按的那个开关
        if (nav.contains(focused)) focused?.focus({ preventScroll: true })
      }),
    )
  }).observe(root, { attributeFilter: ['class'] })
}
