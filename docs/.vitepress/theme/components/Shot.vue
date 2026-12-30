<script setup lang="ts">
// 截图框。截图本身就是 macOS 上系统级截的整扇窗口(自带红黄绿灯、标题栏、透明圆角,见
// scripts/shots/take-shots.mjs),所以这里**不再画假标题栏**,只给一圈跟着圆角走的投影。
// 图片缺失时显示占位框(写明缺哪张),而不是一个破图标 —— 缺图要一眼看得出来,不能静默。
// 点图放大:原宽的图铺满窗口,再点一下或按 Esc 收起。
// width / height 写在 <img> 上,图没下完时位置已经留好,页面不跳。
import { computed, nextTick, ref } from 'vue'
import { shotAttrs } from '../shots'

const props = withDefaults(
  defineProps<{
    /** 截图名(scripts/shots/png/ 下的文件名,不带扩展名) */
    name: string
    alt: string
    caption?: string
    /** 图在页面上的显示宽度,给浏览器挑 1440 宽还是原宽;默认是文档正文的宽度 */
    sizes?: string
    /** 一打开就看得见的图:不懒加载,优先下载 */
    eager?: boolean
  }>(),
  { sizes: '(min-width: 768px) 688px, calc(100vw - 48px)' },
)
const attrs = computed(() => shotAttrs(props.name))
const broken = ref(false)
const zoomed = ref(false)
const dialog = ref<HTMLDialogElement>()
async function zoom() {
  zoomed.value = true
  await nextTick()
  dialog.value?.showModal()
}
</script>

<template>
  <figure class="shot">
    <div class="shot__frame" :class="{ 'is-missing': broken || !attrs }">
      <button v-if="attrs && !broken" type="button" class="shot__open" :aria-label="`放大:${props.alt}`" @click="zoom">
        <img
          :sizes="props.sizes"
          :srcset="attrs.srcset"
          :src="attrs.src"
          :width="attrs.width"
          :height="attrs.height"
          :alt="props.alt"
          :loading="props.eager ? 'eager' : 'lazy'"
          :fetchpriority="props.eager ? 'high' : undefined"
          decoding="async"
          @error="broken = true"
        />
      </button>
      <div v-else class="shot__missing">
        <strong>截图待补</strong>
        <code>{{ props.name }}</code>
        <span>{{ props.alt }}</span>
      </div>
    </div>
    <figcaption v-if="props.caption">{{ props.caption }}</figcaption>
    <Teleport v-if="zoomed && attrs" to="body">
      <dialog ref="dialog" class="shot-zoom" :aria-label="props.alt" @click="dialog?.close()" @close="zoomed = false">
        <img :src="attrs.full" :width="attrs.width" :height="attrs.height" :alt="props.alt" />
      </dialog>
    </Teleport>
  </figure>
</template>

<style scoped>
.shot {
  margin: 24px 0;
}
/* drop-shadow 跟着图片的 alpha 走:窗口圆角外是透明的,投影也就是圆角的。
   深色页面上再叠一圈 0.5px 的亮描边 —— 和 macOS 深色模式下窗口边缘那道细线一个意思,
   否则浅色窗口的边缘还好,深色窗口会和页面底色糊在一起。 */
.shot img {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 22px 36px rgba(20, 16, 60, 0.32)) drop-shadow(0 2px 6px rgba(20, 16, 60, 0.18));
}
.dark .shot img {
  filter: drop-shadow(0 0 0.5px rgba(255, 255, 255, 0.35)) drop-shadow(0 24px 40px rgba(0, 0, 0, 0.55));
}
.shot__open {
  display: block;
  width: 100%;
  cursor: zoom-in;
}
.shot-zoom {
  max-width: none;
  max-height: none;
  width: 100vw;
  height: 100dvh;
  padding: 24px;
  border: 0;
  overflow: auto;
  background: transparent;
  cursor: zoom-out;
}
.shot-zoom::backdrop {
  background: rgba(12, 9, 32, 0.82);
}
.shot-zoom img {
  display: block;
  width: min(100%, calc((100dvh - 48px) * 1.6));
  height: auto;
  margin: auto;
}
/* 手机上按屏宽放等于没放大:给够宽度,横着滑着看 */
@media (max-width: 767px) {
  .shot-zoom img {
    width: 1100px;
    max-width: none;
  }
}
.shot__frame.is-missing {
  border: 1px dashed var(--vp-c-divider);
  border-radius: 14px;
  background: var(--vp-c-bg-soft);
}
.shot__missing {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  aspect-ratio: 16 / 10;
  padding: 24px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  text-align: center;
}
.shot__missing code {
  font-size: 12px;
}
figcaption {
  margin-top: 10px;
  color: var(--vp-c-text-2);
  font-size: 14px;
  text-align: center;
}
</style>
