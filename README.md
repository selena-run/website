# Selena 首页与文档站

Selena 的公开首页和使用文档,VitePress 1.6。

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # 产物在 docs/.vitepress/dist/
npm run preview
```

## 目录

| 路径 | 内容 |
|---|---|
| `docs/index.md` | 首页(hero、左文右图的 showcase、特性卡片、皮肤、快速开始) |
| `docs/features.md` | 功能一览 |
| `docs/guide/` | 使用文档 |
| `docs/plugins/index.md` | 装插件与插件源 |
| `docs/plugins/develop.md` | **自动生成**,不要手改 —— 见下文 |
| `docs/public/screenshots/` | 产品截图(WebP,**自动生成**) —— 见下文 |
| `docs/public/og.jpg` | 分享链接时的预览图(自动生成) |
| `docs/public/registry/v1/` | 官方插件源:索引和插件包,见下文 |
| `docs/public/install.sh` | 安装脚本,线上地址 `https://selena.run/install.sh` |
| `docs/.vitepress/theme/` | 主题:品牌色、`<Shot>` 截图框、`<FeatureShowcase>`、`<SkinStrip>` |
| `scripts/shots/` | 截图脚本(在隔离的 e2e 环境里起 Selena,虚构项目 acme-shop),原图在 `png/` |

## 截图

```bash
node scripts/shots/take-shots.mjs   # 截图,写到 scripts/shots/png/(步骤见文件头)
npm run images                      # 转成 WebP(1440 宽和原宽各一份),并重新生成 og.jpg
```

产品截图统一用「倒影」外观的深色,只有皮肤展示区那六张各用各的(脚本里的 `LOOK`)。原图不发布,站点只用 WebP。页面里写 `<Shot name="chat" alt="…" />`,宽高和两档地址由 `docs/.vitepress/theme/shots.json` 提供(也是 `npm run images` 生成的)。

每页的描述写在 frontmatter 的 `description` 里,搜索结果和分享卡片都用它。

## 公开仓库地址

`docs/.vitepress/config.mts` 顶上的 `REPO_URL`,现在是 `https://github.com/selena-run/selena`。换地址时改这一行,再跑一次 `npm run sync`;安装脚本 `docs/public/install.sh` 里的默认地址要一起改。

## 部署

推到 `main` 后由 `.github/workflows/deploy.yml` 构建并发布到 GitHub Pages。仓库 Settings → Pages 的 Source 选 GitHub Actions,Custom domain 填 `selena.run`(用 Actions 部署时不需要 CNAME 文件)。

`npm run scan` 的词表不在本仓库,CI 里跑不了,**推送前在本机跑**。

## 插件开发文档从源仓库同步

```bash
npm run sync       # 默认读 ../selena 的 opensource 分支
SELENA_REPO=/path/to/selena SELENA_REF=opensource npm run sync
```

读 `PLUGINS.md`,改标题、把仓库内相对链接改写成 `REPO_URL` 下的链接,写到 `docs/plugins/develop.md`。

## 官方插件源

`docs/public/registry/v1/`,线上地址 `https://selena.run/registry/v1/index.json`。Selena 的安装包默认带着它。

```bash
node scripts/registry.mjs add <目录>   # 目录里是打好的 *.tgz 和 index-entries.json
npm run registry                       # 核对索引和包(部署前 CI 也跑)
```

发布过的包不改:内容变了就升版本号再加,旧版本留着。索引由脚本写,不手改。

## 发布前扫描

```bash
npm run build && npm run scan
```

命中数必须为零(否则退出码 1)。词表**不在本仓库里**,默认读仓库根下的 `.scan-patterns.txt`(不进仓库),可以用 `SELENA_SCAN_PATTERNS` 指定;`SCAN_EXTRA` 追加词表(`:` 分隔)。内置一条私网 IPv4 规则。只扫文本文件(插件源里的 `.tgz` 会解开来扫),截图要人工过目。

## 文案约定

遵守 Selena 的名词表:助理(不是秘书/管家/助手)、待办(不是任务)、对话、节点 / 引擎 / 账号、待裁决、需要你关注、通知、助理面板。可以说「基于 Claude Agent SDK」「Powered by Claude」,不要把 Selena 叫成 Claude Code。

## 许可

本仓库的内容按 [Apache License 2.0](LICENSE) 授权。Playfair Display 字体按 SIL OFL 1.1(见 `docs/.vitepress/theme/fonts/playfair-display-LICENSE.txt`),插件包里的第三方内容按包内各自的许可。
