<script setup lang="ts">
// 皮肤一览。selena 是核心内置的;其余是外观插件。
// 名字照抄各自 selena-plugin.json 的 skins 段;色块取各皮 CSS 里浅态的 --bg / --accent。
// 截图由 scripts/shots/take-shots.mjs 出:「开发」布局 + 弹出助理,每套浅、深各一张。
// id 是公开文件名(skin-<id> 和 skin-<id>-dark),对应 take-shots.mjs 的 SKIN_SHOTS,不是插件里真正的皮 id。
import { computed, ref, watch } from 'vue'
import { useData } from 'vitepress'
import { shotAttrs } from '../shots'
import Shot from './Shot.vue'

type Mode = 'light' | 'dark'

const skins = [
  { id: 'selena', name: 'Selena', source: '内置', bg: '#f5f6f8', accent: '#6247c9', desc: '默认皮肤,紫色强调色,信息密度高。' },
  { id: 'mirror', name: '倒影', source: '外观插件', bg: '#fbfbfb', accent: '#1f74ac', desc: '宋体标题、硬边色块,上下分成「水线之上 · 水线之下」两半。' },
  { id: 'journal', name: '手账', source: '外观插件', bg: '#f7f5ea', accent: '#b5602e', desc: '纸面底色、粉彩和手绘线条。' },
]
const MODES: { id: Mode; label: string }[] = [
  { id: 'light', label: '浅色' },
  { id: 'dark', label: '深色' },
]

const { isDark, frontmatter } = useData()
const active = ref('selena')
const cur = computed(() => skins.find((s) => s.id === active.value)!)

// 没点过就跟着站点的明暗走,点过之后按点的来
const picked = ref<Mode | null>(null)
const mode = computed<Mode>(() => picked.value ?? (isDark.value ? 'dark' : 'light'))

const shotName = (id: string, m: Mode) => (m === 'dark' ? `skin-${id}-dark` : `skin-${id}`)
const shot = computed(() => shotName(active.value, mode.value))
const sizes = computed(() =>
  frontmatter.value.layout === 'home'
    ? '(min-width: 1152px) 1024px, calc(100vw - 48px)'
    : '(min-width: 768px) 688px, calc(100vw - 48px)',
)

/** 下好并解码一张图。鼠标移上去就先叫一次,点的时候多半已经好了。 */
const loads = new Map<string, Promise<void>>()
function load(name: string): Promise<void> {
  const a = shotAttrs(name)
  if (!a) return Promise.resolve()
  let p = loads.get(name)
  if (!p) {
    const img = new Image()
    img.sizes = sizes.value
    img.srcset = a.srcset
    p = img.decode().catch(() => {
      loads.delete(name) // 没下成的下次再试
    })
    loads.set(name, p)
  }
  return p
}

// 按钮立刻响应;截图等新图下好了再换,中间留着旧的,不闪空白
const shown = ref({ name: shot.value, alt: altText() })
function altText() {
  return `「${cur.value.name}」皮肤${mode.value === 'dark' ? '深色' : '浅色'}主题:开发布局,助理面板展开`
}
watch(shot, async (name) => {
  await load(name)
  if (name === shot.value) shown.value = { name, alt: altText() }
})
</script>

<template>
  <div v-reveal class="skins">
    <div class="skins__bar">
      <div class="skins__tabs" role="group" aria-label="皮肤">
        <button
          v-for="s in skins"
          :key="s.id"
          type="button"
          :aria-pressed="active === s.id"
          class="skins__tab"
          :class="{ 'is-active': active === s.id }"
          :style="{ '--skin-accent': s.accent }"
          @pointerenter="load(shotName(s.id, mode))"
          @click="active = s.id"
        >
          <span class="skins__swatch" :style="{ background: s.bg, borderColor: s.accent }">
            <span :style="{ background: s.accent }" />
          </span>
          {{ s.name }}
        </button>
      </div>
      <ClientOnly>
        <div class="skins__modes" role="group" aria-label="截图的明暗">
          <button
            v-for="m in MODES"
            :key="m.id"
            type="button"
            :aria-pressed="mode === m.id"
            class="skins__mode"
            :class="{ 'is-active': mode === m.id }"
            @pointerenter="load(shotName(active, m.id))"
            @click="picked = m.id"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <template v-if="m.id === 'light'">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
              </template>
              <path v-else d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
            </svg>
            {{ m.label }}
          </button>
        </div>
      </ClientOnly>
    </div>
    <p class="skins__desc">
      <strong>{{ cur.name }}</strong>
      <span class="skins__src" :class="{ 'is-builtin': cur.source === '内置' }">{{ cur.source }}</span>
      {{ cur.desc }}
    </p>
    <div class="skins__stage" :style="{ '--skin-accent': cur.accent }">
      <div class="skins__halo" aria-hidden="true" />
      <ClientOnly>
        <Transition name="skin">
          <Shot :key="shown.name" :name="shown.name" :sizes="sizes" :alt="shown.alt" />
        </Transition>
        <template #fallback><div class="skins__hold" /></template>
      </ClientOnly>
    </div>
  </div>
</template>

<style scoped>
.skins__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
}
.skins__modes {
  display: inline-flex;
  padding: 3px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
}
.skins__mode {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 14px 4px 10px;
  border-radius: 999px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}
.skins__mode:hover {
  color: var(--vp-c-text-1);
}
.skins__mode.is-active {
  background: var(--vp-c-brand-soft);
  color: var(--vp-c-brand-1);
}
.skins__mode svg {
  width: 16px;
  height: 16px;
}
/* 截图要等浏览器知道站点是明是暗才画,先按图的比例占住位置 */
.skins__hold {
  margin: 24px 0 0;
  aspect-ratio: 16 / 10;
}
.skins__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.skins__tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px 6px 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, transform 0.2s, box-shadow 0.2s;
}
.skins__tab:hover {
  border-color: var(--skin-accent);
  transform: translateY(-2px);
}
.skins__tab.is-active {
  border-color: var(--skin-accent);
  background: color-mix(in srgb, var(--skin-accent) 14%, transparent);
  box-shadow: 0 8px 24px -10px var(--skin-accent);
}
.skins__swatch {
  position: relative;
  width: 20px;
  height: 20px;
  border: 2px solid;
  border-radius: 50%;
}
.skins__swatch span {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
}
.skins__desc {
  margin: 16px 0 0;
  color: var(--vp-c-text-2);
}
.skins__src {
  display: inline-block;
  margin: 0 6px 0 4px;
  padding: 0 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 999px;
  font-size: 12px;
  line-height: 20px;
  vertical-align: 1px;
  color: var(--vp-c-text-2);
}
.skins__src.is-builtin {
  border-color: var(--skin-accent, var(--vp-c-brand-1));
  color: var(--vp-c-brand-1);
}
.skins__stage {
  position: relative;
  margin-top: 8px;
}
.skins__stage :deep(.shot) {
  margin-bottom: 0;
}
/* 截图背后的光晕跟着当前皮肤的强调色变 */
.skins__halo {
  position: absolute;
  inset: 10% 8% -2%;
  z-index: -1;
  border-radius: 40px;
  background: radial-gradient(ellipse at center, var(--skin-accent), transparent 70%);
  filter: blur(60px);
  opacity: 0.45;
  transition: background 0.6s;
}
/* 新图盖在旧图上淡入,旧图原地不动,等新图盖满了再撤 —— 两张图大小一样,看着就是换了颜色 */
.skin-enter-active {
  position: relative;
  z-index: 1;
  transition: opacity 0.25s;
}
.skin-leave-active {
  position: absolute;
  inset: 0;
  transition: opacity 0.05s linear 0.25s;
}
.skin-enter-from,
.skin-leave-to {
  opacity: 0;
}
</style>
