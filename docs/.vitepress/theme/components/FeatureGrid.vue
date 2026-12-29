<script setup lang="ts">
// 首页特性卡片。替代 VitePress 自带的 features(那个只能放 emoji / 图片)。
// 数据写在 index.md 的 frontmatter(highlights:)里;icon 填下面 ICONS 的键名。
// 图标是手写的 24×24 线条 SVG,stroke 用 currentColor,颜色由卡片的渐变底决定。
import { useData, withBase } from 'vitepress'

interface Item {
  icon: keyof typeof ICONS
  title: string
  details: string
  link?: string
  linkText?: string
}

const ICONS = {
  // 两个对话气泡:前面那个完整闭合,后面那个的两端接在前一个的边上(被挡住的部分不画)
  chat: [
    'M6.5 3h7A2.5 2.5 0 0 1 16 5.5v4a2.5 2.5 0 0 1-2.5 2.5H9l-3 2.7v-2.75A2.5 2.5 0 0 1 4 9.5v-4A2.5 2.5 0 0 1 6.5 3z',
    'M16 8h1.5A2.5 2.5 0 0 1 20 10.5v5a2.5 2.5 0 0 1-2.5 2.5v3L14 18h-1.5a2.5 2.5 0 0 1-2.5-2.5V12',
    'M7.5 7.5h5',
  ],
  // 窗口 + 代码括号
  workbench: [
    'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
    'M3 8.5h18',
    'M9.5 12 7 14.5 9.5 17',
    'M14.5 12 17 14.5 14.5 17',
  ],
  // 月牙 + 一颗小星:助理
  secretary: [
    'M20.5 13.5A8.5 8.5 0 1 1 10.5 3.5 7 7 0 0 0 20.5 13.5z',
    'M17.5 3.5v4M15.5 5.5h4',
  ],
  // 拼块:插件与皮肤
  plugin: [
    'M4 11V7.5A1.5 1.5 0 0 1 5.5 6H9a2 2 0 1 1 4 0h3.5A1.5 1.5 0 0 1 18 7.5V11a2 2 0 1 1 0 4v3.5a1.5 1.5 0 0 1-1.5 1.5H13a2 2 0 1 0-4 0H5.5A1.5 1.5 0 0 1 4 18.5V15a2 2 0 1 0 0-4z',
  ],
  // 盾牌 + 对勾
  shield: [
    'M12 3 4.5 6v5.5c0 4.5 3.2 8 7.5 9.5 4.3-1.5 7.5-5 7.5-9.5V6z',
    'M8.8 12.2 11 14.4l4.4-4.6',
  ],
  // 三台节点连线
  nodes: [
    'M9 3.5h6a1 1 0 0 1 1 1V8a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z',
    'M3 15.5h6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-3.5a1 1 0 0 1 1-1z',
    'M15 15.5h6a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-3.5a1 1 0 0 1 1-1z',
    'M12 9v3M6 15.5V12h12v3.5',
  ],
} as const

// 每张卡片图标底的渐变:紫 → 靛蓝 → 月光金 → 玫红 → 青 → 夜蓝,循环使用
const PALETTE = [
  ['#9b7bff', '#5a3bc4'],
  ['#5b8cff', '#3a3fc9'],
  ['#f6c96b', '#d9822b'],
  ['#ff7eb6', '#b63d8f'],
  ['#4fd1c5', '#2b7fb8'],
  ['#8b6deb', '#1e1b4b'],
]

const { frontmatter } = useData()
const items = (frontmatter.value.highlights ?? []) as Item[]

function onMove(e: PointerEvent) {
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  el.style.setProperty('--mx', `${e.clientX - r.left}px`)
  el.style.setProperty('--my', `${e.clientY - r.top}px`)
}
</script>

<template>
  <section class="home-section fgrid">
    <component
      :is="it.link ? 'a' : 'div'"
      v-for="(it, i) in items"
      :key="it.title"
      v-reveal
      class="fcard"
      :href="it.link ? withBase(it.link) : undefined"
      :style="{ '--delay': `${i * 70}ms`, '--g1': PALETTE[i % PALETTE.length][0], '--g2': PALETTE[i % PALETTE.length][1] }"
      @pointermove="onMove"
    >
      <span class="fcard__spot" aria-hidden="true" />
      <span class="fcard__icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path v-for="d in ICONS[it.icon] ?? []" :key="d" :d="d" />
        </svg>
      </span>
      <h3 class="fcard__title">{{ it.title }}</h3>
      <p class="fcard__details">{{ it.details }}</p>
      <span v-if="it.link" class="fcard__more">
        {{ it.linkText ?? '了解更多' }}
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" />
        </svg>
      </span>
    </component>
  </section>
</template>

<style scoped>
.fgrid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
  padding-top: 24px !important;
}
@media (min-width: 640px) {
  .fgrid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 960px) {
  .fgrid { grid-template-columns: repeat(3, 1fr); gap: 22px; }
}

.fcard {
  --mx: 50%;
  --my: 0%;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 26px 24px 22px;
  overflow: hidden;
  border-radius: 18px;
  background: var(--glass-bg);
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  color: inherit;
  text-decoration: none !important;
  isolation: isolate;
  transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.35s;
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.06) inset, 0 20px 40px -28px rgba(30, 27, 75, 0.45);
}
/* 渐变描边:mask 挖空中间,只留 1px 边 */
.fcard::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(140deg, var(--glass-edge-1), var(--glass-edge-2) 45%, var(--glass-edge-3));
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  transition: opacity 0.35s;
}
.fcard:hover {
  transform: translateY(-6px);
  box-shadow: 0 1px 0 rgba(255, 255, 255, 0.08) inset, 0 30px 60px -30px rgba(98, 71, 201, 0.65);
}

/* 跟着鼠标走的光斑 */
.fcard__spot {
  position: absolute;
  inset: 0;
  z-index: -1;
  background: radial-gradient(320px circle at var(--mx) var(--my), var(--spot), transparent 60%);
  opacity: 0;
  transition: opacity 0.35s;
}
.fcard:hover .fcard__spot {
  opacity: 1;
}

.fcard__icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 18px;
  border-radius: 14px;
  color: #fff;
  background: linear-gradient(135deg, var(--g1), var(--g2));
  box-shadow: 0 10px 26px -10px var(--g1), 0 0 0 1px rgba(255, 255, 255, 0.22) inset;
  transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.fcard__icon svg {
  width: 26px;
  height: 26px;
}
.fcard:hover .fcard__icon {
  transform: rotate(-8deg) scale(1.08);
}

.fcard__title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.4;
}
.fcard__details {
  flex: 1;
  margin: 0;
  color: var(--vp-c-text-2);
  font-size: 14.5px;
  line-height: 1.75;
}
.fcard__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 600;
}
.fcard__more svg {
  width: 14px;
  height: 14px;
  transition: transform 0.3s;
}
.fcard:hover .fcard__more svg {
  transform: translateX(4px);
}
</style>
