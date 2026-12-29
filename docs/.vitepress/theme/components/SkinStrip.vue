<script setup lang="ts">
// 皮肤一览。selena 是核心内置的;其余是外观插件。
// 名字与明暗态照抄各自 selena-plugin.json 的 skins 段;色块取各皮 CSS 里浅态的 --bg / --accent。
// 截图由 scripts/shots/take-shots.mjs 出:「开发」布局 + 弹出助理。id 是公开文件名(screenshots/skin-<id>.png),
// 对应 take-shots.mjs 的 SKIN_SHOTS,不是插件里真正的皮 id。
import { ref, computed } from 'vue'
import Shot from './Shot.vue'

const skins = [
  { id: 'selena', name: 'Selena', source: '内置', modes: '浅 / 深', bg: '#f5f6f8', accent: '#6247c9', desc: '默认皮肤,紫色强调色,信息密度高。' },
  { id: 'mirror', name: '倒影', source: '外观插件', modes: '浅 / 深', bg: '#fbfbfb', accent: '#1f74ac', desc: '宋体标题、硬边色块,上下分成「水线之上 · 水线之下」两半。' },
  { id: 'journal', name: '手账', source: '外观插件', modes: '浅 / 深', bg: '#f7f5ea', accent: '#b5602e', desc: '纸面底色、粉彩和手绘线条。' },
]

const active = ref('selena')
const cur = computed(() => skins.find((s) => s.id === active.value)!)
</script>

<template>
  <div v-reveal class="skins">
    <div class="skins__tabs" role="tablist">
      <button
        v-for="s in skins"
        :key="s.id"
        role="tab"
        :aria-selected="active === s.id"
        class="skins__tab"
        :class="{ 'is-active': active === s.id }"
        :style="{ '--skin-accent': s.accent }"
        @click="active = s.id"
      >
        <span class="skins__swatch" :style="{ background: s.bg, borderColor: s.accent }">
          <span :style="{ background: s.accent }" />
        </span>
        {{ s.name }}
      </button>
    </div>
    <p class="skins__desc">
      <strong>{{ cur.name }}</strong>
      <span class="skins__src" :class="{ 'is-builtin': cur.source === '内置' }">{{ cur.source }}</span>
      {{ cur.modes }} — {{ cur.desc }}
    </p>
    <div class="skins__stage" :style="{ '--skin-accent': cur.accent }">
      <div class="skins__halo" aria-hidden="true" />
      <Transition name="skin" mode="out-in">
        <Shot :key="cur.id" :src="`/screenshots/skin-${cur.id}.png`" :alt="`「${cur.name}」皮肤:开发布局,助理面板展开`" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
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
.skin-enter-active,
.skin-leave-active {
  transition: opacity 0.25s, transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.skin-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.99);
}
.skin-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
