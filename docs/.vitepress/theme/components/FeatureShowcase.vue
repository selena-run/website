<script setup lang="ts">
// 首页的「左文右图、交替排列」功能区块。数据写在 index.md 的 frontmatter(showcase:)里,
// 改文案不用碰这个组件。
import { useData, withBase } from 'vitepress'
import Shot from './Shot.vue'

interface Item {
  kicker: string
  title: string
  body: string
  points?: string[]
  shot: string
  alt: string
  link?: string
}

const { frontmatter } = useData()
const items = (frontmatter.value.showcase ?? []) as Item[]
</script>

<template>
  <section class="home-section showcase">
    <header v-reveal class="section-head">
      <p class="section-eyebrow">界面</p>
      <h2 class="section-title"><span class="grad-text">四个</span>主要面板</h2>
    </header>

    <div
      v-for="(it, i) in items"
      :key="it.title"
      class="showcase__row"
      :class="{ 'showcase__row--flip': i % 2 === 1 }"
    >
      <div v-reveal class="showcase__text">
        <p class="showcase__kicker">
          <span class="showcase__num">{{ String(i + 1).padStart(2, '0') }}</span>
          {{ it.kicker }}
        </p>
        <h3>{{ it.title }}</h3>
        <p class="showcase__body">{{ it.body }}</p>
        <ul v-if="it.points?.length">
          <li v-for="p in it.points" :key="p">{{ p }}</li>
        </ul>
        <a v-if="it.link" class="showcase__more" :href="withBase(it.link)">
          详细了解
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 8h10M9 4l4 4-4 4" />
          </svg>
        </a>
      </div>
      <div v-reveal class="showcase__media" style="--delay: 120ms">
        <div class="showcase__halo" aria-hidden="true" />
        <Shot :src="it.shot" :alt="it.alt" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.showcase__row {
  display: grid;
  gap: 28px;
  align-items: center;
  margin-bottom: 72px;
}
@media (min-width: 960px) {
  .showcase__row {
    grid-template-columns: 5fr 7fr;
    gap: 56px;
    margin-bottom: 112px;
  }
  .showcase__row--flip .showcase__text {
    order: 2;
  }
}

.showcase__kicker {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 10px;
  color: var(--vp-c-brand-1);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.08em;
}
.showcase__num {
  font-family: var(--vp-font-family-mono);
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
  background: linear-gradient(135deg, #8b6deb, #e9b764);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.showcase h3 {
  margin: 0 0 14px;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.3;
  letter-spacing: -0.01em;
}
.showcase__body {
  margin: 0 0 14px;
  color: var(--vp-c-text-2);
  line-height: 1.85;
}
.showcase ul {
  margin: 0 0 18px;
  padding: 0;
  list-style: none;
}
.showcase li {
  position: relative;
  padding-left: 22px;
  color: var(--vp-c-text-1);
  line-height: 1.9;
}
/* 列表符号:一颗小四角星 */
.showcase li::before {
  content: '';
  position: absolute;
  left: 2px;
  top: 0.62em;
  width: 11px;
  height: 11px;
  background: linear-gradient(135deg, #8b6deb, #e9b764);
  clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
}
.showcase__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid var(--vp-c-brand-soft);
  border-radius: 999px;
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.25s, border-color 0.25s;
}
.showcase__more svg {
  width: 14px;
  height: 14px;
  transition: transform 0.3s;
}
.showcase__more:hover {
  border-color: var(--vp-c-brand-1);
}
.showcase__more:hover svg {
  transform: translateX(4px);
}

.showcase__media {
  position: relative;
}
/* 截图背后的彩色光晕 */
.showcase__halo {
  position: absolute;
  inset: 8% 6% -4%;
  z-index: -1;
  border-radius: 40px;
  background: conic-gradient(from 180deg at 50% 50%, #8b6deb, #5b8cff, #4fd1c5, #f6c96b, #ff7eb6, #8b6deb);
  filter: blur(56px);
  opacity: 0.35;
  transition: opacity 0.5s;
}
.dark .showcase__halo {
  opacity: 0.28;
}
.showcase__media:hover .showcase__halo {
  opacity: 0.55;
}
.showcase__media :deep(.shot) {
  margin: 0;
  transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.showcase__media:hover :deep(.shot) {
  transform: translateY(-6px) scale(1.01);
}
</style>
