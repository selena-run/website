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
      theme: isDark.value ? 'dark' : 'default',
    })
    // 每次换一个 id:mermaid 渲染前会删掉页面上同 id 的元素,沿用旧 id 会把正显示的图删掉
    const result = await mermaid.render(`${props.id}-${turn}`, source.value)
    // 代码块加载失败过一次之后,再渲染可能不抛错,而是正常返回一张报错图
    if (result.diagramType !== 'error') next = result.svg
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
