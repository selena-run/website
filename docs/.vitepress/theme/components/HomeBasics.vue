<script setup lang="ts">
// 首页「写代码的部分」:四个特点之后,两张并排的图讲对话和编辑器。数据在 index.md 的 basics:。
import { useData, withBase } from 'vitepress'
import Shot from './Shot.vue'

interface Item {
  title: string
  body: string
  shot: string
  alt: string
  link: string
}

const { frontmatter } = useData()
const items = (frontmatter.value.basics ?? []) as Item[]
</script>

<template>
  <section class="home-section">
    <header v-reveal class="section-head">
      <p class="section-eyebrow">写代码</p>
      <h2 class="section-title">跟 AI 写代码,<span class="grad-text">不用换窗口</span></h2>
    </header>
    <div class="basics">
      <div v-for="(it, i) in items" :key="it.title" v-reveal class="basics__item" :style="{ '--delay': `${i * 90}ms` }">
        <h3>
          <a :href="withBase(it.link)">
            {{ it.title }}
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </a>
        </h3>
        <p>{{ it.body }}</p>
        <Shot :name="it.shot" :alt="it.alt" sizes="(min-width: 1152px) 556px, (min-width: 860px) 48vw, calc(100vw - 48px)" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.basics {
  display: grid;
  gap: 48px;
}
@media (min-width: 860px) {
  .basics {
    grid-template-columns: 1fr 1fr;
    gap: 40px;
  }
}
.basics__item :deep(.shot) {
  margin: 28px 0 0;
}
.basics h3 {
  margin: 0 0 10px;
  font-size: 22px;
  font-weight: 700;
}
.basics h3 a {
  color: inherit;
  text-decoration: none;
}
.basics h3 svg {
  display: inline-block;
  width: 18px;
  height: 18px;
  vertical-align: -2px;
  color: var(--vp-c-brand-1);
  transition: transform 0.3s;
}
.basics h3 a:hover svg {
  transform: translateX(4px);
}
.basics h3 a:hover {
  color: var(--vp-c-brand-1);
}
.basics p {
  margin: 0;
  color: var(--vp-c-text-2);
  line-height: 1.85;
}
</style>
