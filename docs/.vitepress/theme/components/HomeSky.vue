<script setup lang="ts">
// 首页专用的整页背景:几团缓慢漂移的极光光斑(CSS) + 一层 canvas 星空(闪烁、偶尔一颗流星)。
// 固定定位、z-index:-1、不接收鼠标事件,不影响任何布局。
// 深色是夜空(白 / 月光金的星),浅色是黎明(淡紫的星、粉金的光)。
// prefers-reduced-motion 时只画一帧静态星空,极光也不动。
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useData } from 'vitepress'

const { isDark } = useData()
const canvas = ref<HTMLCanvasElement | null>(null)

interface Star { x: number; y: number; r: number; phase: number; speed: number; gold: boolean; depth: number }
interface Meteor { x: number; y: number; vx: number; vy: number; life: number; max: number }

let stars: Star[] = []
let meteors: Meteor[] = []
let raf = 0
let w = 0
let h = 0
let dpr = 1
let nextMeteorAt = 0
let reduced = false

function seed() {
  // 密度按面积算,大屏也不会稀疏;上限防止 4K 屏上太多
  const count = Math.min(420, Math.round((w * h) / 4200))
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() < 0.08 ? 1.3 + Math.random() * 1.1 : 0.35 + Math.random() * 0.9,
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.8,
    gold: Math.random() < 0.18,
    depth: 0.15 + Math.random() * 0.85,
  }))
}

function resize() {
  const c = canvas.value
  if (!c) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  w = window.innerWidth
  h = window.innerHeight
  c.width = Math.round(w * dpr)
  c.height = Math.round(h * dpr)
  c.style.width = `${w}px`
  c.style.height = `${h}px`
  seed()
  if (reduced) draw(0)
}

function spawnMeteor(t: number) {
  const fromLeft = Math.random() < 0.5
  const speed = 9 + Math.random() * 6
  const angle = (Math.PI / 180) * (22 + Math.random() * 18)
  meteors.push({
    x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
    y: -20 + Math.random() * h * 0.3,
    vx: (fromLeft ? 1 : -1) * Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    life: 0,
    max: 55 + Math.random() * 35,
  })
  nextMeteorAt = t + 3500 + Math.random() * 6000
}

function draw(t: number) {
  const c = canvas.value
  if (!c) return
  const ctx = c.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const dark = isDark.value
  // 下拉时 scrollY 是负的,当 0 用:星星跟着页面一起走,不做视差
  const scroll = Math.max(0, window.scrollY)
  const base = dark ? '255,255,255' : '98,71,201'
  const gold = dark ? '251,227,166' : '199,154,58'
  const alphaScale = dark ? 1 : 0.55

  for (const s of stars) {
    // 视差:越「近」的星随滚动移得越多;取模让星空无缝循环
    let y = (s.y - scroll * s.depth * 0.25) % h
    if (y < 0) y += h
    const tw = reduced ? 0.75 : 0.5 + 0.5 * Math.sin(s.phase + (t / 1000) * s.speed)
    // 靠近顶边逐渐变淡:下拉露出来的那块浏览器只填纯色,星星要是在顶边齐刷刷断掉就是一条线
    const rise = Math.min(1, 0.1 + y / 150)
    const a = (0.25 + tw * 0.75) * alphaScale * (0.5 + s.depth * 0.5) * rise
    ctx.beginPath()
    ctx.fillStyle = `rgba(${s.gold ? gold : base},${a.toFixed(3)})`
    ctx.arc(s.x, y, s.r, 0, Math.PI * 2)
    ctx.fill()
    // 大星加一个十字星芒
    if (s.r > 1.3 && tw > 0.6) {
      const len = s.r * 5 * tw
      ctx.strokeStyle = `rgba(${s.gold ? gold : base},${(a * 0.55).toFixed(3)})`
      ctx.lineWidth = 0.6
      ctx.beginPath()
      ctx.moveTo(s.x - len, y)
      ctx.lineTo(s.x + len, y)
      ctx.moveTo(s.x, y - len)
      ctx.lineTo(s.x, y + len)
      ctx.stroke()
    }
  }

  if (reduced) return

  if (t > nextMeteorAt) spawnMeteor(t)
  meteors = meteors.filter((m) => m.life < m.max)
  for (const m of meteors) {
    m.life++
    m.x += m.vx
    m.y += m.vy
    const fade = Math.sin((m.life / m.max) * Math.PI)
    const tail = 14
    const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail)
    g.addColorStop(0, `rgba(${gold},${(0.95 * fade * alphaScale).toFixed(3)})`)
    g.addColorStop(1, `rgba(${base},0)`)
    ctx.strokeStyle = g
    ctx.lineWidth = 1.6
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(m.x, m.y)
    ctx.lineTo(m.x - m.vx * tail, m.y - m.vy * tail)
    ctx.stroke()
  }
}

function loop(t: number) {
  draw(t)
  raf = requestAnimationFrame(loop)
}

function onVisibility() {
  if (reduced) return
  cancelAnimationFrame(raf)
  if (!document.hidden) raf = requestAnimationFrame(loop)
}

// sky-top = 停在顶部或正在往下拉(见下面 .sky 的样式);
// 给 style.css 用:sky-pulled = 正在顶部往下拉(只有 Safari 会给出负的 scrollY),sky-below = 已经滚过第一屏
function markScroll() {
  const root = document.documentElement.classList
  root.toggle('sky-top', window.scrollY <= 0)
  root.toggle('sky-pulled', window.scrollY < 0)
  root.toggle('sky-below', window.scrollY > window.innerHeight)
}

function onScroll() {
  markScroll()
  if (reduced) draw(0)
}

onMounted(() => {
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  resize()
  markScroll()
  nextMeteorAt = performance.now() + 1500
  window.addEventListener('resize', resize)
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  if (!reduced) raf = requestAnimationFrame(loop)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  window.removeEventListener('resize', resize)
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('visibilitychange', onVisibility)
  document.documentElement.classList.remove('sky-top', 'sky-pulled', 'sky-below')
})

watch(isDark, () => {
  if (reduced) draw(0)
})
</script>

<template>
  <div class="sky" aria-hidden="true">
    <div class="sky__aurora sky__aurora--a" />
    <div class="sky__aurora sky__aurora--b" />
    <div class="sky__aurora sky__aurora--c" />
    <canvas ref="canvas" class="sky__stars" />
    <div class="sky__edge" />
    <div class="sky__fade" />
  </div>
</template>

<style scoped>
.sky {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background:
    radial-gradient(ellipse 120% 70% at 50% -10%, var(--sky-top) 0%, transparent 70%),
    var(--vp-c-bg);
  --sky-top: rgba(139, 109, 235, 0.18);
}
/* 在顶部时改成跟着页面走。Safari 下拉回弹时,fixed 的星空会缺一截(高度等于下拉距离),
   页面顶边露出一道硬边。停在顶部就先换好,不等开始拉:两种定位此时位置相同,看不出切换 */
.sky-top .sky {
  position: absolute;
  bottom: auto;
  height: 100vh;
  height: 100dvh;
}
.dark .sky {
  --sky-top: rgba(67, 48, 166, 0.55);
  background:
    radial-gradient(ellipse 120% 70% at 50% -10%, var(--sky-top) 0%, transparent 70%),
    linear-gradient(180deg, #0d0b24 0%, #0b0a1a 55%, var(--vp-c-bg) 100%);
}

.sky__stars {
  position: absolute;
  inset: 0;
}

.sky__aurora {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.55;
  will-change: transform;
}
.sky__aurora--a {
  top: -18vh;
  left: -10vw;
  width: 60vw;
  height: 55vh;
  background: radial-gradient(circle, #8b6deb 0%, transparent 65%);
  animation: drift-a 26s ease-in-out infinite alternate;
}
.sky__aurora--b {
  top: 5vh;
  right: -15vw;
  width: 55vw;
  height: 60vh;
  background: radial-gradient(circle, #f2b8d8 0%, transparent 65%);
  opacity: 0.45;
  animation: drift-b 32s ease-in-out infinite alternate;
}
.sky__aurora--c {
  top: 45vh;
  left: 20vw;
  width: 50vw;
  height: 45vh;
  background: radial-gradient(circle, #fbe3a6 0%, transparent 65%);
  opacity: 0.35;
  animation: drift-c 38s ease-in-out infinite alternate;
}
.dark .sky__aurora--a {
  background: radial-gradient(circle, #6d45c9 0%, transparent 65%);
  opacity: 0.6;
}
.dark .sky__aurora--b {
  background: radial-gradient(circle, #2b6fd6 0%, transparent 65%);
  opacity: 0.38;
}
.dark .sky__aurora--c {
  background: radial-gradient(circle, #c2418f 0%, transparent 65%);
  opacity: 0.22;
}

/* 顶边渐变到 --sky-edge(也是 body 的底色),下拉露出底色时接得上 */
.sky__edge {
  position: absolute;
  inset: 0 0 auto 0;
  height: 180px;
  background: var(--sky-edge);
  /* 先慢后快再慢:直线渐变在起点有个折角,看着像一条缝 */
  -webkit-mask-image: linear-gradient(180deg, #000, rgba(0, 0, 0, 0.92) 15%, rgba(0, 0, 0, 0.7) 33%, rgba(0, 0, 0, 0.36) 57%, rgba(0, 0, 0, 0.1) 80%, transparent);
  mask-image: linear-gradient(180deg, #000, rgba(0, 0, 0, 0.92) 15%, rgba(0, 0, 0, 0.7) 33%, rgba(0, 0, 0, 0.36) 57%, rgba(0, 0, 0, 0.1) 80%, transparent);
}

/* 底部渐隐到页面底色,让长页面下半段回到干净的阅读背景 */
.sky__fade {
  position: absolute;
  inset: auto 0 0 0;
  height: 30vh;
  background: linear-gradient(180deg, transparent, var(--vp-c-bg));
  opacity: 0.6;
}

@keyframes drift-a {
  0% { transform: translate(0, 0) scale(1); }
  100% { transform: translate(18vw, 10vh) scale(1.2); }
}
@keyframes drift-b {
  0% { transform: translate(0, 0) scale(1.1); }
  100% { transform: translate(-20vw, 14vh) scale(0.9); }
}
@keyframes drift-c {
  0% { transform: translate(0, 0) scale(0.9); }
  100% { transform: translate(-14vw, -12vh) scale(1.15); }
}

@media (prefers-reduced-motion: reduce) {
  .sky__aurora { animation: none; }
}
</style>
