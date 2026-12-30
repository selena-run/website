<script setup lang="ts">
// hero 下方的一条无限横向滚动的关键词带。内容复制两份首尾相接,translateX(-50%) 正好无缝。
// 两端用 mask 渐隐;鼠标悬停时暂停;prefers-reduced-motion 时不滚。
const words = [
  'Claude Agent SDK',
  'Codex',
  'MCP',
  '技能',
  '子代理',
  'Monaco',
  'LSP',
  'which-key',
  'magit',
  'helm',
  '集成终端',
  '预览面板',
  'Mermaid',
  'Graphviz',
  'Vega-Lite',
  'D2',
  '公式',
  '插件',
  '皮肤',
  '远程节点',
  '权限分级',
]
</script>

<template>
  <div class="marquee" aria-label="技术与能力关键词">
    <div class="marquee__track">
      <template v-for="n in 2" :key="n">
        <span v-for="w in words" :key="`${n}-${w}`" class="marquee__item" :aria-hidden="n === 2">
          <svg viewBox="-10 -10 20 20" aria-hidden="true"><path d="M0,-9 Q1.6,-1.6 9,0 Q1.6,1.6 0,9 Q-1.6,1.6 -9,0 Q-1.6,-1.6 0,-9 Z" /></svg>
          {{ w }}
        </span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.marquee {
  position: relative;
  max-width: 1152px;
  margin: 8px auto 0;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}
.marquee__track {
  display: flex;
  width: max-content;
  gap: 12px;
  padding: 10px 0;
  animation: scroll 48s linear infinite;
}
.marquee:hover .marquee__track {
  animation-play-state: paused;
}
.marquee__item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px;
  border: 1px solid var(--glass-edge-2);
  border-radius: 999px;
  background: var(--glass-bg);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}
.marquee__item svg {
  width: 11px;
  height: 11px;
  fill: #e9b764;
}
@keyframes scroll {
  to { transform: translateX(calc(-50% - 6px)); }
}
@media (prefers-reduced-motion: reduce) {
  .marquee__track { animation: none; flex-wrap: wrap; width: auto; justify-content: center; }
  .marquee__item[aria-hidden='true'] { display: none; }
}
</style>
