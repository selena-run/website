import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { h } from 'vue'
import { useData } from 'vitepress'
import './style.css'
import FeatureShowcase from './components/FeatureShowcase.vue'
import FeatureGrid from './components/FeatureGrid.vue'
import SkinStrip from './components/SkinStrip.vue'
import Shot from './components/Shot.vue'
import HomeSky from './components/HomeSky.vue'
import HeroMoon from './components/HeroMoon.vue'
import TechMarquee from './components/TechMarquee.vue'
import Mermaid from './components/Mermaid.vue'
import { reveal } from './reveal'
import { reloadOnDeploy } from './reload-on-deploy'

export default {
  extends: DefaultTheme,
  Layout() {
    const { frontmatter } = useData()
    return h(DefaultTheme.Layout, null, {
      // 星空背景只在首页出现;文档页保持干净的阅读底色
      'layout-top': () => (frontmatter.value.layout === 'home' ? h(HomeSky) : null),
      'home-hero-image': () => h(HeroMoon),
      'home-hero-after': () => h(TechMarquee),
    })
  },
  enhanceApp({ app, router }) {
    app.directive('reveal', reveal)
    app.component('FeatureShowcase', FeatureShowcase)
    app.component('FeatureGrid', FeatureGrid)
    app.component('SkinStrip', SkinStrip)
    app.component('Shot', Shot)
    app.component('Mermaid', Mermaid)
    if (!import.meta.env.SSR) reloadOnDeploy(router)
  },
} satisfies Theme
