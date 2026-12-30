<script setup lang="ts">
// 首屏右侧的主视觉(窄屏在文字上方):取应用图标里的月牙和星芒,去掉 app 图标的圆角方底,
// 加上光晕呼吸、两条倾斜的轨道(各有一颗小卫星沿轨道跑)、星芒闪烁、整体缓慢漂浮。
// 鼠标移上去会跟着指针轻微倾斜。prefers-reduced-motion 时全部静止。
import { onMounted, ref } from 'vue'

const reduced = ref(true)
const tilt = ref({ x: 0, y: 0 })

onMounted(() => {
  reduced.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

function onMove(e: PointerEvent) {
  if (reduced.value) return
  const el = e.currentTarget as HTMLElement
  const r = el.getBoundingClientRect()
  const px = (e.clientX - r.left) / r.width - 0.5
  const py = (e.clientY - r.top) / r.height - 0.5
  tilt.value = { x: py * -14, y: px * 14 }
}
function onLeave() {
  tilt.value = { x: 0, y: 0 }
}

// 轨道:中心 (200,200),各自倾斜
const orbitA = 'M 30 200 A 170 58 0 1 1 370 200 A 170 58 0 1 1 30 200 Z'
const orbitB = 'M 62 200 A 138 40 0 1 1 338 200 A 138 40 0 1 1 62 200 Z'
</script>

<template>
  <div
    class="moon"
    :class="{ 'is-still': reduced }"
    @pointermove="onMove"
    @pointerleave="onLeave"
  >
    <svg
      class="moon__svg"
      viewBox="0 0 400 400"
      role="img"
      aria-label="Selena 的月牙标志"
      :style="{ transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }"
    >
      <defs>
        <radialGradient id="hm-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stop-color="#fde68a" stop-opacity="0.38" />
          <stop offset="0.35" stop-color="#b6a5ff" stop-opacity="0.22" />
          <stop offset="0.7" stop-color="#6d45c9" stop-opacity="0.1" />
          <stop offset="1" stop-color="#6d45c9" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="hm-moon" x1="0.2" y1="0.1" x2="0.8" y2="0.95">
          <stop offset="0" stop-color="#fffbf0" />
          <stop offset="0.6" stop-color="#fbe3a6" />
          <stop offset="1" stop-color="#e9b764" />
        </linearGradient>
        <linearGradient id="hm-orbit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#b6a5ff" stop-opacity="0.4" />
          <stop offset="0.35" stop-color="#b6a5ff" stop-opacity="0.9" />
          <stop offset="0.7" stop-color="#fbe3a6" stop-opacity="0.9" />
          <stop offset="1" stop-color="#b6a5ff" stop-opacity="0.4" />
        </linearGradient>
        <mask id="hm-cres">
          <circle cx="196" cy="206" r="104" fill="#fff" />
          <circle cx="248" cy="168" r="99" fill="#000" />
        </mask>
        <filter id="hm-blur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="12" />
        </filter>
        <filter id="hm-spark" x="-150%" y="-150%" width="400%" height="400%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <!-- pathLength 取虚线周期 8 的整数倍(接近真实周长),椭圆接口处点距才齐 -->
        <path id="hm-path-a" :d="orbitA" pathLength="760" />
        <path id="hm-path-b" :d="orbitB" pathLength="600" />
      </defs>

      <!-- 背后的大光晕 -->
      <circle class="moon__glow" cx="150" cy="240" r="180" fill="url(#hm-glow)" />

      <!-- 后半段轨道(被月亮挡住的那一半先画) -->
      <g transform="rotate(-18 200 200)" class="moon__orbit">
        <use href="#hm-path-a" fill="none" stroke="url(#hm-orbit)" stroke-width="1.2" stroke-dasharray="2 6" />
      </g>
      <g transform="rotate(24 200 200)" class="moon__orbit moon__orbit--b">
        <use href="#hm-path-b" fill="none" stroke="url(#hm-orbit)" stroke-width="1.2" opacity="0.85" />
      </g>

      <!-- 月牙:先一层模糊的光,再实体 -->
      <g class="moon__body">
        <g mask="url(#hm-cres)">
          <circle cx="196" cy="206" r="104" fill="#fde68a" opacity="0.6" filter="url(#hm-blur)" />
          <circle cx="196" cy="206" r="104" fill="url(#hm-moon)" />
          <!-- 几处浅浅的环形山 -->
          <circle cx="140" cy="240" r="13" fill="#e9b764" opacity="0.22" />
          <circle cx="168" cy="284" r="8" fill="#e9b764" opacity="0.2" />
          <circle cx="118" cy="196" r="6" fill="#e9b764" opacity="0.18" />
        </g>
      </g>

      <!-- 卫星:沿轨道跑 -->
      <g v-if="!reduced" transform="rotate(-18 200 200)">
        <circle r="4.5" fill="#fbe3a6" filter="url(#hm-spark)">
          <animateMotion dur="14s" repeatCount="indefinite" rotate="auto">
            <mpath href="#hm-path-a" />
          </animateMotion>
        </circle>
      </g>
      <g v-if="!reduced" transform="rotate(24 200 200)">
        <circle r="3" fill="#b6a5ff" filter="url(#hm-spark)">
          <animateMotion dur="9s" repeatCount="indefinite" begin="-4s">
            <mpath href="#hm-path-b" />
          </animateMotion>
        </circle>
      </g>

      <!-- 星芒 -->
      <g fill="#fde68a" filter="url(#hm-spark)">
        <g transform="translate(292 112)"><path class="moon__spark" style="--d: 0s" d="M0,-26 Q4,-4 26,0 Q4,4 0,26 Q-4,4 -26,0 Q-4,-4 0,-26 Z" /></g>
        <g transform="translate(326 176)"><path class="moon__spark" style="--d: 1.1s" d="M0,-14 Q2.4,-2.4 14,0 Q2.4,2.4 0,14 Q-2.4,2.4 -14,0 Q-2.4,-2.4 0,-14 Z" /></g>
        <g transform="translate(254 72)"><path class="moon__spark" style="--d: 2.2s" d="M0,-9 Q1.6,-1.6 9,0 Q1.6,1.6 0,9 Q-1.6,1.6 -9,0 Q-1.6,-1.6 0,-9 Z" /></g>
        <g transform="translate(96 108)"><path class="moon__spark" style="--d: 0.6s" d="M0,-8 Q1.4,-1.4 8,0 Q1.4,1.4 0,8 Q-1.4,1.4 -8,0 Q-1.4,-1.4 0,-8 Z" /></g>
        <g transform="translate(330 296)"><path class="moon__spark" style="--d: 1.7s" d="M0,-10 Q1.8,-1.8 10,0 Q1.8,1.8 0,10 Q-1.8,1.8 -10,0 Q-1.8,-1.8 0,-10 Z" /></g>
      </g>
    </svg>
  </div>
</template>

<style scoped>
.moon {
  position: relative;
  width: min(100%, 240px);
  aspect-ratio: 1;
  margin: 0 auto;
}
@media (min-width: 640px) {
  .moon { width: min(100%, 320px); }
}
@media (min-width: 960px) {
  .moon { width: min(100%, 440px); }
}

.moon__svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
  animation: float 7s ease-in-out infinite;
}

.moon__glow {
  transform-box: fill-box;
  transform-origin: center;
  animation: breathe 6s ease-in-out infinite;
}

.moon__orbit use {
  animation: dash 30s linear infinite;
}
.moon__orbit--b use {
  /* 虚线周期(1+7)要能整除 @keyframes dash 的 400,否则每圈循环时会跳一下 */
  stroke-dasharray: 1 7;
  animation-duration: 22s;
  animation-direction: reverse;
}

.moon__body {
  filter: drop-shadow(0 0 22px rgba(251, 227, 166, 0.55));
}

.moon__spark {
  transform-box: fill-box;
  transform-origin: center;
  animation: twinkle 3.2s ease-in-out infinite;
  animation-delay: var(--d);
}

@keyframes float {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -14px; }
}
@keyframes breathe {
  0%, 100% { opacity: 0.75; scale: 0.94; }
  50% { opacity: 1; scale: 1.04; }
}
@keyframes dash {
  to { stroke-dashoffset: -400; }
}
@keyframes twinkle {
  0%, 100% { opacity: 1; scale: 1; rotate: 0deg; }
  50% { opacity: 0.35; scale: 0.6; rotate: 45deg; }
}

.is-still .moon__svg,
.is-still .moon__glow,
.is-still .moon__orbit use,
.is-still .moon__spark {
  animation: none;
}
</style>
