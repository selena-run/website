<script setup lang="ts">
// 截图框。截图本身就是 macOS 上系统级截的整扇窗口(自带红黄绿灯、标题栏、透明圆角,见
// scripts/shots/take-shots.mjs),所以这里**不再画假标题栏**,只给一圈跟着圆角走的投影。
// 图片缺失时显示占位框(写明缺哪张),而不是一个破图标 —— 缺图要一眼看得出来,不能静默。
import { ref } from 'vue'
import { withBase } from 'vitepress'

const props = defineProps<{ src: string; alt: string; caption?: string }>()
const broken = ref(false)
</script>

<template>
  <figure class="shot">
    <div class="shot__frame" :class="{ 'is-missing': broken }">
      <img
        v-if="!broken"
        :src="withBase(props.src)"
        :alt="props.alt"
        loading="lazy"
        @error="broken = true"
      />
      <div v-else class="shot__missing">
        <strong>截图待补</strong>
        <code>{{ props.src }}</code>
        <span>{{ props.alt }}</span>
      </div>
    </div>
    <figcaption v-if="props.caption">{{ props.caption }}</figcaption>
  </figure>
</template>

<style scoped>
.shot {
  margin: 24px 0;
}
/* drop-shadow 跟着图片的 alpha 走:窗口圆角外是透明的,投影也就是圆角的。
   深色页面上再叠一圈 0.5px 的亮描边 —— 和 macOS 深色模式下窗口边缘那道细线一个意思,
   否则浅色窗口的边缘还好,深色窗口(main-dark)会和页面底色糊在一起。 */
.shot img {
  display: block;
  width: 100%;
  height: auto;
  filter: drop-shadow(0 22px 36px rgba(20, 16, 60, 0.32)) drop-shadow(0 2px 6px rgba(20, 16, 60, 0.18));
}
.dark .shot img {
  filter: drop-shadow(0 0 0.5px rgba(255, 255, 255, 0.35)) drop-shadow(0 24px 40px rgba(0, 0, 0, 0.55));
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
