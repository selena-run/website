// 每次部署,带哈希的代码块都会改名,旧文件随即 404。换版前打开的页面再去按需加载(比如画图),就会失败。
// 这时线上如果确实换了版,就刷新一次拿新版;只是断网或网络差则不刷,免得把正在看的页面刷没。
import type { Router } from 'vitepress'

const KEY = 'selena-site:reloaded-from'
const APP_JS = /\/assets\/app\.[\w-]+\.js/

let checking = false

async function reloadIfDeployed() {
  if (checking) return
  checking = true
  try {
    const current = document.querySelector('script[type="module"][src*="/assets/app."]')?.getAttribute('src')?.match(APP_JS)?.[0]
    if (!current) return
    const res = await fetch(location.pathname, { cache: 'reload' })
    const latest = res.ok ? (await res.text()).match(APP_JS)?.[0] : undefined
    if (!latest || latest === current) return
    // 同一个旧版本只刷一次:CDN 各节点更新有先后,刷完可能还是旧的,不能一直刷
    if (sessionStorage.getItem(KEY) === current) return
    sessionStorage.setItem(KEY, current)
    location.reload()
  } catch {
    // 断网,或 sessionStorage 不可用:不刷新
  } finally {
    checking = false
  }
}

export function reloadOnDeploy(router: Router) {
  // 按需加载的代码块没拿到
  window.addEventListener('vite:preloadError', reloadIfDeployed)
  // 页面自己的代码块没拿到:VitePress 会重取 hashmap.json 换上新的映射表,再加载新版的页面。
  // 如果新旧两版的 Vue 文件也不同,新页面里的组件不会挂载(图是空白),而且没有任何报错,所以要在这里拦。
  const pageHash = () => (window as { __VP_HASH_MAP__?: unknown }).__VP_HASH_MAP__
  const initial = pageHash()
  router.onAfterPageLoad = async () => {
    if (pageHash() !== initial) await reloadIfDeployed()
  }
}
