import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import { useData } from 'vitepress'
import './style.css'
import FeatureShowcase from './components/FeatureShowcase.vue'
import FeatureGrid from './components/FeatureGrid.vue'
import HomeBasics from './components/HomeBasics.vue'
import DownloadGrid from './components/DownloadGrid.vue'
import SkinStrip from './components/SkinStrip.vue'
import Shot from './components/Shot.vue'
import HomeSky from './components/HomeSky.vue'
import HeroMoon from './components/HeroMoon.vue'
import TechMarquee from './components/TechMarquee.vue'
import Mermaid from './components/Mermaid.vue'
import { reveal } from './reveal'
import { reloadOnDeploy } from './reload-on-deploy'
import { syncSafariToolbar } from './safari-toolbar'

export default {
  extends: DefaultTheme,
  Layout() {
    const { frontmatter } = useData()
    return h(DefaultTheme.Layout, null, {
      // 星空背景只在首页出现;文档页保持干净的阅读底色
      'layout-top': () => (frontmatter.value.layout === 'home' ? h(HomeSky) : null),
      // 首屏:左边字标、标语和按钮(index.md 的 hero),右边月亮,下面一张居中的主界面大图
      'home-hero-info-before': () => h('span', { class: 'hero-name' }, 'Selena'),
      'home-hero-image': () => h(HeroMoon),
      'home-hero-after': () => [
        h(Shot, {
          class: 'hero-shot',
          name: 'main',
          alt: 'Selena 主界面:左边是对话,右边是文件树和代码',
          sizes: '(min-width: 1280px) 1152px, (min-width: 640px) calc(100vw - 48px), 640px',
          eager: true,
        }),
        h(TechMarquee),
      ],
    })
  },
  enhanceApp({ app, router }) {
    app.directive('reveal', reveal)
    app.component('FeatureShowcase', FeatureShowcase)
    app.component('FeatureGrid', FeatureGrid)
    app.component('HomeBasics', HomeBasics)
    app.component('DownloadGrid', DownloadGrid)
    app.component('SkinStrip', SkinStrip)
    app.component('Shot', Shot)
    app.component('Mermaid', Mermaid)
    if (import.meta.env.SSR) return
    reloadOnDeploy(router)
    syncSafariToolbar()
    // 窄屏的整屏菜单,默认主题没接 Esc
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.querySelector('.VPNavScreen')) document.querySelector<HTMLElement>('.VPNavBarHamburger')?.click()
    })
  },
} satisfies Theme
