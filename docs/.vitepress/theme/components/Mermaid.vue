<script setup lang="ts">
// 盖掉 vitepress-plugin-mermaid 自带的同名组件(在 theme/index.ts 注册;
// dev 模式下 Vue 会因此警告「already been registered」,正常)。
// 自带的那个渲染失败时,会把 mermaid 的「Syntax error in text」留在页面最底部,切到别的页也不消失;
// 而失败多半只是画图的代码块没下载到。这里改成在原位显示提示和图的源码。
import mermaid from 'mermaid'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useData } from 'vitepress'

const props = defineProps<{ graph: string; id: string }>()

const { isDark } = useData()

// 配色跟站点走:紫色线条,节点底色比页面稍深(浅色)或稍亮(深色)
const COLORS = {
  light: { node: '#efeafc', border: '#8b6deb', text: '#2a2350', line: '#6d5bb0', group: '#f8f6fe', groupBorder: '#d3c8f3', label: '#ffffff' },
  dark: { node: '#2d2750', border: '#8b77e6', text: '#e9e5fb', line: '#a594f0', group: '#201d31', groupBorder: '#4b4280', label: '#161327' },
}
function themeVariables(dark: boolean) {
  const c = dark ? COLORS.dark : COLORS.light
  return {
    darkMode: dark,
    background: 'transparent',
    primaryColor: c.node,
    primaryBorderColor: c.border,
    primaryTextColor: c.text,
    secondaryColor: c.group,
    tertiaryColor: c.group,
    lineColor: c.line,
    textColor: c.text,
    clusterBkg: c.group,
    clusterBorder: c.groupBorder,
    titleColor: c.text,
    edgeLabelBackground: c.label,
  }
}
const source = computed(() => decodeURIComponent(props.graph))
const svg = ref('')
const failed = ref(false)
let latest = 0

async function draw() {
  const turn = ++latest
  let next = ''
  try {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      suppressErrorRendering: true,
      theme: 'base',
      themeVariables: themeVariables(isDark.value),
    })
    // 每次换一个 id:mermaid 渲染前会删掉页面上同 id 的元素,沿用旧 id 会把正显示的图删掉
    const result = await mermaid.render(`${props.id}-${turn}`, source.value)
    // 代码块加载失败过一次之后,再渲染可能不抛错,而是正常返回一张报错图
    // 把图的原始宽度记成变量,窄屏时按它决定最少画多宽
    if (result.diagramType !== 'error') next = result.svg.replace(/max-width: ([\d.]+px)/, '$&; --w: $1')
  } catch (e) {
    console.error(e)
  }
  if (turn !== latest) return
  // 切换明暗时重画失败,就留着原来那张
  if (next) svg.value = next
  failed.value = !svg.value
}

const reload = () => location.reload()

onMounted(draw)
watch(isDark, draw)
onUnmounted(() => latest++)
</script>

<template>
  <div v-if="failed" class="mermaid-failed">
    <p>图没有加载出来,下面是它的源码。<button type="button" @click="reload">刷新重试</button></p>
    <pre><code>{{ source }}</code></pre>
  </div>
  <div v-else class="mermaid" v-html="svg"></div>
</template>

<style scoped>
.mermaid :deep(p) {
  /* mermaid 按自己的行高量标签大小,正文的 1.8 倍行高会让末行被裁掉 */
  line-height: inherit;
}
/* 手机上缩到屏宽字就看不清了:最多缩到八成,横着滑 */
@media (max-width: 767px) {
  .mermaid {
    overflow-x: auto;
  }
  .mermaid :deep(svg) {
    min-width: calc(var(--w) * 0.8);
  }
}
.mermaid-failed {
  margin: 16px 0;
  padding: 12px 16px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg-soft);
  font-size: 14px;
}
.mermaid-failed p {
  margin: 0;
  color: var(--vp-c-text-2);
}
.mermaid-failed button {
  margin-left: 8px;
  color: var(--vp-c-brand-1);
  font-weight: 500;
}
.mermaid-failed pre {
  margin: 12px 0 0;
  overflow-x: auto;
  line-height: 1.6;
}
</style>
