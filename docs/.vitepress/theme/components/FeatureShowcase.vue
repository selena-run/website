<script setup lang="ts">
// 首页的「左文右图、交替排列」功能区块。数据写在 index.md 的 frontmatter(showcase:)里,
// 改文案不用碰这个组件。
// 一行可以配几张图(shots:),图上方的小标签切换;只有一张时不显示标签。
import { reactive } from 'vue'
import { useData, withBase } from 'vitepress'
import { loadShot } from '../shots'
import Shot from './Shot.vue'

interface Item {
  kicker: string
  title: string
  body: string
  points?: string[]
  shots: { label: string; name: string; alt: string }[]
  link?: string
}

const { frontmatter } = useData()
const items = (frontmatter.value.showcase ?? []) as Item[]
const sizes = '(min-width: 1152px) 640px, (min-width: 960px) 56vw, calc(100vw - 48px)'
// picked:按钮选中的;shown:正显示的图。新图下好了才换,中间留着旧的,不闪空白
const picked = reactive<Record<number, number>>({})
const shown = reactive<Record<number, number>>({})
async function pick(i: number, k: number) {
  picked[i] = k
  await loadShot(items[i].shots[k].name, sizes)
  if (picked[i] === k) shown[i] = k
}
</script>

<template>
  <section class="home-section showcase">
    <header v-reveal class="section-head">
      <p class="section-eyebrow">亮点</p>
      <h2 class="section-title">Selena 的<span class="grad-text">四个特点</span></h2>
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
        <div v-if="it.shots.length > 1" class="showcase__tabs">
          <button
            v-for="(s, k) in it.shots"
            :key="s.name"
            type="button"
            :aria-pressed="(picked[i] ?? 0) === k"
            @pointerenter="loadShot(s.name, sizes)"
            @click="pick(i, k)"
          >
            {{ s.label }}
          </button>
        </div>
        <Shot :name="it.shots[shown[i] ?? 0].name" :alt="it.shots[shown[i] ?? 0].alt" :sizes="sizes" />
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
  /* 图在左边的行,列宽也要对调,图才始终占宽的那一列 */
  .showcase__row--flip {
    grid-template-columns: 7fr 5fr;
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
  text-wrap: balance;
  /* 中文只在标点处断行,不把「系统」拆成两行 */
  word-break: keep-all;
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
  color: var(--on-brand-soft);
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
.showcase__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.showcase__tabs button {
  padding: 6px 16px;
  border: 1px solid var(--glass-line);
  border-radius: 999px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 500;
  transition: color 0.25s, background 0.25s, border-color 0.25s;
}
.showcase__tabs button:hover {
  color: var(--vp-c-text-1);
  border-color: var(--vp-c-brand-1);
}
.showcase__tabs button[aria-pressed='true'] {
  border-color: transparent;
  background: var(--vp-c-brand-soft);
  color: var(--on-brand-soft);
}
.showcase__media :deep(.shot) {
  margin: 0;
  transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.showcase__media:hover :deep(.shot) {
  transform: translateY(-6px) scale(1.01);
}
</style>
