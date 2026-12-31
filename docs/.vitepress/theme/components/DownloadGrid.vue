<script setup lang="ts">
// 安装包下载。链接固定指向 GitHub 最新 Release 里的同名文件(文件名不带版本号),发新版本不用改这里。
// 文件名由代码仓库的 .github/workflows/release.yml 和 scripts/package.sh 决定,那边改名这里要一起改。
const RELEASES = 'https://github.com/selena-run/selena/releases'
const file = (name: string) => `${RELEASES}/latest/download/${name}`

const PLATFORMS = [
  {
    id: 'mac',
    name: 'macOS',
    note: 'Apple Silicon(M 系列)、Intel 芯片',
    files: [
      { label: 'Apple Silicon .dmg', name: 'Selena-mac-arm64.dmg' },
      { label: 'Intel .dmg', name: 'Selena-mac-x64.dmg' },
    ],
  },
  {
    id: 'linux',
    name: 'Linux',
    note: 'x64 / arm64 架构',
    files: [
      { label: 'x64 .deb', name: 'Selena-linux-x64.deb' },
      { label: 'x64 .AppImage', name: 'Selena-linux-x64.AppImage' },
      { label: 'arm64 .deb', name: 'Selena-linux-arm64.deb' },
      { label: 'arm64 .AppImage', name: 'Selena-linux-arm64.AppImage' },
    ],
  },
]
</script>

<template>
  <div class="dl">
    <div v-for="p in PLATFORMS" :key="p.id" class="dl__card">
      <h3 class="dl__name">{{ p.name }}</h3>
      <p class="dl__note">{{ p.note }}</p>
      <div class="dl__files">
        <a v-for="f in p.files" :key="f.name" :href="file(f.name)">{{ f.label }}</a>
      </div>
    </div>
  </div>
  <p class="dl__foot">
    <a :href="`${RELEASES}/latest`" target="_blank" rel="noopener">版本说明和校验和</a>
  </p>
</template>

<style scoped>
.dl {
  display: grid;
  gap: 18px;
  margin: 28px 0 0;
}
@media (min-width: 860px) {
  .dl { grid-template-columns: repeat(2, 1fr); gap: 22px; }
}
.dl__card {
  display: flex;
  flex-direction: column;
  padding: 24px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 18px;
  background: var(--glass-bg);
}
.dl__name {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.dl__note {
  flex: 1;
  margin: 6px 0 20px;
  color: var(--vp-c-text-2);
  font-size: 14.5px;
}
.dl__files {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.dl__files a {
  padding: 8px 16px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 999px;
  color: var(--vp-c-brand-1);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
}
.dl__files a:hover { background: var(--vp-c-brand-soft); }
.dl__foot {
  margin: 16px 0 0;
  font-size: 14px;
  text-align: center;
}
.dl__foot a { color: var(--vp-c-text-2); }
</style>
