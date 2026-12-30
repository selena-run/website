---
description: 下载安装包,或用一条命令从源码构建并安装 Selena:平台支持、首次打开、更新与卸载、从源码跑和打包。
---

# 安装与运行

有两种装法:下载安装包,或者用脚本在自己的机器上从源码构建。想改代码,看 [从源码跑](#从源码跑)。

## 平台

| 平台 | 状态 |
|---|---|
| macOS(Apple Silicon) | 主力平台,日常在用 |
| Linux | 能跑,开发和自动化测试在这上面跑;macOS 专属的那几样(通知中心小组件、系统手势)没有 |
| Windows | 还没有安装包:有打包配置,**没测过** |

## 下载安装包

<DownloadGrid />

更新就是下载新版再装一遍,对话、待办等数据会保留。目前没有自动更新。

### 第一次打开被系统拦住

- **macOS**:安装包没有 Apple 的签名证书,系统会当成来源不明的程序。把 Selena 拖进「应用程序」后打开一次,弹窗里点「完成」;再到 <span class="ui-path">系统设置 → 隐私与安全性</span> 底部点「仍要打开」。也可以在终端里运行:

  ```bash
  xattr -dr com.apple.quarantine /Applications/Selena.app
  ```

- **Linux**:推荐 `.deb`,用 `sudo apt install ./Selena-linux-x64.deb` 安装。AppImage 要先 `chmod +x`;Ubuntu 23.10 起默认限制用户命名空间,AppImage 在这些系统上会关掉 Chromium 沙箱运行,`.deb` 不会。

不想放行的话,用下面的脚本在本机构建。

## 从源码构建的前置

以下只有用脚本安装或从源码跑才需要。

- **Node.js ≥ 22.22.2**(`package.json` 的 `engines` 写死了这个下限)
- npm、git
- macOS:Xcode 命令行工具(`xcode-select --install`)
- Linux:python3、make、g++(编译终端组件用)
- 约 6 GB 磁盘空间
- 第一次 `npm install` 比较久:Agent SDK 带一个约 242MB 的原生二进制

## 用脚本安装

```bash
curl -fsSL https://selena.run/install.sh | sh
```

国内网络加 `--mirror`,npm 和 Electron 走 npmmirror.com 镜像:

```bash
curl -fsSL https://selena.run/install.sh | sh -s -- --mirror
```

脚本依次检查依赖、下载源码、构建、安装。时间主要花在下载和构建上,Linux arm64 上实测全新安装约 4 分半,网络慢会更久。它不用 sudo,也不装系统依赖,缺什么会告诉你怎么装。写入的位置:

| 内容 | 位置 |
|---|---|
| 源码和构建缓存 | `~/.local/share/selena-src` |
| macOS 应用 | `/Applications/Selena.app` |
| Linux 应用 | `~/.local/opt/selena`,命令是 `~/.local/bin/selena` |

- **更新**:重新运行同一条命令。Selena 开着的话,macOS 上会先退出、装完再打开。
- **装指定版本**:默认装[最新的发布版本](https://github.com/selena-run/selena/releases),还没有发布版本时装 `main`。要别的版本,命令末尾改成 `sh -s -- --ref=<tag 或分支>`,比如 `--ref=main`。
- **卸载**:命令末尾改成 `sh -s -- --uninstall`,对话、待办等数据会保留。
- **已经有一份自己打包的 Selena**:脚本会先问你要不要替换。

::: warning Linux 上启动时报沙箱错误
Ubuntu 23.10 起默认限制用户命名空间,Electron 的沙箱会起不来。脚本检测到这种情况,会在最后打印两条需要 sudo 的授权命令,每次更新后要重做一次。
:::

## 从源码跑

```bash
git clone https://github.com/selena-run/selena.git
cd selena
npm install
node node_modules/electron/install.js   # 下载 Electron 本体
npm run dev                             # 开发模式(带热更新)
```

第二行不能省。现在的 `electron` npm 包**安装时不再下载本体**,要等第一次用到才下;而 `npm run dev` 走的 electron-vite 不会替你补下。`npm run dev` 会先跑一次 `check:electron`,缺了就停下并提示这一句。

::: tip 国内网络
下载 Electron 慢的话,在命令前面加镜像:

```bash
ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ node node_modules/electron/install.js
```
:::

升级 Electron 版本之后要重新跑一次 `install.js`。

## 常用命令

| 命令 | 干什么 |
|---|---|
| `npm run dev` | 开发模式启动(Vite dev server + Electron,热更新) |
| `npm run build` | 类型检查 + 构建到 `out/` |
| `npm start` | 加载 `out/`(不起 dev server)—— 等同最终 app 的形态 |
| `npm run package` | 打包成本机可装的应用 |
| `npm run package:install` | 打包并装进 `/Applications`(macOS) |
| `npm run package:dmg` | 额外出一个 `.dmg` |
| `npm run verify` | 类型检查 + lint + 单测,提交前跑这个 |
| `npm test` | 单测(vitest) |
| `npm run e2e:all` | 端到端探针:真起 Electron。Linux 无显示器时加 `SELENA_E2E_XVFB=1` 并用 `xvfb-run -a` |

## 打成 macOS app

```bash
npm run package            # → dist/mac*/Selena.app
npm run package:install    # 顺便装进 /Applications(旧版先暂存成 Selena.app.prev,新版起不来会搬回来)
```

`scripts/package.sh` 还认这些参数:`--no-build`(`out/` 已是最新时跳过构建)、`--arch=x64`(交叉打 Intel 版,默认跟随本机架构)。

::: warning 关于签名
没有 Apple 开发者证书时,Apple Silicon 上**完全没签名**的 `.app` 会被系统直接拒掉(报「已损坏」)。`package.sh` 打完包后会用一张**本机自签名证书**签一次 —— 第一次打包前先跑:

```bash
bash scripts/make-signing-cert.sh
```

它造一张只在本机有效的证书导入登录钥匙串。这张证书**不能拿去分发**。

已知代价:每次重新打包安装后,第一次启动会弹一次钥匙串授权框(Selena 用系统钥匙串加密保存密钥)。输入密码、点「始终允许」即可。这个框只有用 Apple Developer ID 签名才能根除,原因写在 `make-signing-cert.sh` 的文件头里。
:::

## 第一次启动之后

1. 接上 AI:见 [登录与账号](./login)。
2. 打开一个项目目录,开始第一段对话:见 [对话](./chat)。
3. 想给助理起个名字、换一身皮肤:见 [设置总览](./settings)、[皮肤](./skins)。
