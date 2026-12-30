---
description: Selena 内置的 Monaco 编辑器:代码导航、跳转定义与引用,以及各语言的语言服务器怎么安装。
---

# 代码编辑器与语言服务

右侧面板默认开的就是「代码」:左边文件树,右边 Monaco 编辑器(和 VS Code 同一个编辑器内核)。

<Shot name="editor" alt="代码编辑器与文件树" />

## 编辑器

文件头部一排按钮:

| 按钮 | 作用 |
|---|---|
| 保存 | <kbd>⌘S</kbd> |
| 对比自上次提交以来的改动 | 和 git 里上一版做 diff |
| 查看这个文件的提交历史 | 相当于 `git log --follow` |
| 单独摊开成右侧的一个标签页 | 把这个文件钉成一个独立的只读标签 |
| 渲染预览 ⇄ 源码 | Markdown / SVG / CSV 文件才有 |
| 在内嵌浏览器里渲染这个页面 | `.html` 文件才有,见 [终端与预览](./terminal-preview#本地-html-预览) |
| 对话气泡图标 | **把这个文件递给当前对话**:附加到输入框、光标移过去,你接着打字说要怎么改 |

- 编辑器里的查找在 <kbd>⌃S</kbd> 上:列出这个文件里的全部命中,边打边筛,上下选;Monaco 原来的 <kbd>⌘F</kbd> 让给了「在这一屏里找」。
- <span class="ui-path">设置 → 编辑器</span>:自动保存、字号与换行。
- 编辑器在磁盘上的文件被别人(比如 AI)改掉时会提示,不会静默覆盖。

## 代码导航(LSP)

| 操作 | mac | 其他平台 |
|---|---|---|
| 跳到定义(<kbd>⌘</kbd> 点一下、<kbd>F12</kbd> 也行) | <kbd>⌥.</kbd> | <kbd>Alt+.</kbd> |
| 回到刚才那儿 | <kbd>⌥,</kbd> | <kbd>Alt+,</kbd> |
| 再跳回去 | <kbd>⌃⌥,</kbd> | <kbd>Alt+/</kbd> |
| 找引用 | <kbd>⌥⇧/</kbd> | <kbd>Alt+Shift+/</kbd> |
| 改名(所有用到的地方一起改) | <kbd>⌥⇧R</kbd> | <kbd>Alt+Shift+R</kbd> |
| 在当前文件里跳符号 | <kbd>⌥M</kbd> <kbd>j</kbd> <kbd>s</kbd> | <kbd>Ctrl+M</kbd> <kbd>j</kbd> <kbd>s</kbd> |
| 走过的位置 | <kbd>⌥M</kbd> <kbd>j</kbd> <kbd>l</kbd> | <kbd>Ctrl+M</kbd> <kbd>j</kbd> <kbd>l</kbd> |

**语言服务默认一个都不跑。** 第一次在某个项目里按 <kbd>⌥.</kbd> 时,Selena 会当场问你这个项目要不要开。开了之后,项目工具条和底部会出现「诊断」圆点。

## 设置 → 语言服务

<span class="ui-path">设置 → 语言服务</span> 分三节:

1. **跳到定义** —— 总开关「开启语言服务」,以及「在 xx 项目里启用」。
2. **语言服务器** —— 一张表,列出已配置的语言服务和它们在哪台机器上装没装。远程项目可以切换「看哪台机器」。
3. **添加语言** —— 搜索框支持语言名、后缀或别名(`c++`、`.kt`、`k8s` 都行)。

内置 7 种:TypeScript / JavaScript、Swift(SourceKit)、Go(gopls)、Rust(rust-analyzer)、Python(Pyright)、JSON、YAML。「添加语言」里另有四十来种可挑,按安装方式分四档:

| 安装方式 | 怎么装 | 举例 |
|---|---|---|
| **npm** | `npm i --prefix <Selena 自己的目录> <包名>`,用你自己配置的 npm 源 | Bash、HTML、CSS / SCSS / Less、Markdown、Dockerfile、Vue、Svelte、PHP、GraphQL、Prisma、Solidity… |
| **download** | 直接下载上游发布的二进制。**版本钉死、校验 sha256,对不上就整个失败** | clangd、Kotlin(需要 JVM)、Lua、Zig、Terraform、TOML、TexLab… |
| **toolchain** | 用这门语言自己的包管理器(cargo / dotnet / pip / gem)装进 Selena 的目录,前提是本机已有这个工具链 | C#、Ruby、F#、Fortran、CMake |
| **system** | Selena 不装,只给出安装命令提示,你自己装 | Java、Haskell、Elixir、Dart、OCaml、Nix… |

几点要知道的:

- **只有你点「安装」才会联网**,没有任何自动安装。装到 Selena 自己的目录(`userData/lsp/<id>/`),**不碰** `~/.cargo/bin`、`GEM_HOME` 这些全局位置。
- **download 档第一次下载前会弹一张同意卡**,列出下载地址、sha256 和目标机器;同意一次之后不再问,设置页里能撤销。
- toolchain 档没有 sha256、不钉版本 —— 它信任的是「你本来就信任的包管理器 + 你自己配的源」。Selena 不传任何源参数,你配的镜像源直接生效。
- Python 那档会检查 `venv` / `ensurepip` 能不能用:Debian / Ubuntu 默认不带 `python3-venv`,缺了界面会说清楚,而不是给你一个点了必然失败的按钮。
- 想加表里没有的语言服务:在 `userData/lsp/servers.json`(全局)或项目里的 `.selena/lsp.json` 里自己写一条。
