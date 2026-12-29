# Git 面板

Selena 有两套 Git 界面,操作同一个仓库,按习惯选:

- **鼠标版**:「代码」面板左列的 **Git** 档,常用操作都有按钮。
- **magit 版**:键盘优先,单键完成几乎所有操作,铺满整块主区。用过 Emacs magit 的人会很熟悉。

<Shot src="/screenshots/git.png" alt="magit 风格的 Git 面板" />

::: tip Git 面板会联网
「取回 / 拉取 / 推送」会连你的远端仓库。这是你点了才发生的,没有后台自动 fetch。
:::

## 鼠标版

- **分支行**:点击切换 / 管理分支。
- **同步**三个按钮:
  - 取回 —— `fetch --prune`,不动工作区
  - 拉取 —— **只允许快进**
  - 推送 —— 要点两下确认
- **已暂存 / 改动** 两个列表,「全部加入暂存区」等批量按钮;提交框写说明后提交。
- **更多提交方式**:提交并推送 / 提交并同步(先拉后推)/ 提交(跳过钩子)/ 用这段说明修补上一条。强制推送一律用 `--force-with-lease`。
- **⋯ 菜单**:撤销上一条提交(三档)、把暂存的改动并进上一条、存个快照;变基 / 合并 / 拣选 / 回滚 / 重置 / 补丁这几项会转到 magit 版去做。
- 储藏、标签、远端、工作树各有一个区;提交历史里能看**提交详情**和**文件历史**。

## magit 版

### 打开

| 方式 | 键 |
|---|---|
| Git 档里的 ⌨ 按钮 | — |
| 跳到 magit | <kbd>⌥M</kbd> <kbd>j</kbd> <kbd>g</kbd> |
| 直接进某个操作 | <kbd>⌥M</kbd> <kbd>g</kbd> 再按 <kbd>s</kbd> 暂存 / <kbd>c</kbd> 提交 / <kbd>p</kbd> 推送 / <kbd>l</kbd> 拉取 / <kbd>f</kbd> 取回 / <kbd>b</kbd> 分支菜单 |
| 退出 | <kbd>q</kbd> |

不需要先打开右侧面板。(非 mac 平台前缀键是 <kbd>Ctrl+M</kbd>。)

### 直接按的键

| 键 | 作用 |
|---|---|
| <kbd>s</kbd> / <kbd>u</kbd> | 暂存 / 取消暂存(光标在哪一块就作用于哪一块,可以细到 hunk) |
| <kbd>S</kbd> / <kbd>U</kbd> | 全部暂存 / 全部取消暂存 |
| <kbd>k</kbd> | 丢弃改动(**不可逆**) |
| <kbd>K</kbd> | 取消跟踪(文件留在盘上) |
| <kbd>x</kbd> | 快速 reset |
| <kbd>Tab</kbd> | 折叠 / 展开 |
| <kbd>1</kbd>–<kbd>4</kbd>(或 <kbd>⌥1</kbd>–<kbd>⌥4</kbd>) | 折到第 N 层 |
| <kbd>n</kbd> / <kbd>p</kbd> | 下 / 上一行 |
| <kbd>⌥n</kbd> / <kbd>⌥p</kbd> | 同层的下 / 上一个 |
| <kbd>^</kbd> | 跳到父段 |
| <kbd>g</kbd> | 刷新 |
| <kbd>l</kbd> | 提交历史 |
| <kbd>y</kbd> | 所有 ref |
| <kbd>$</kbd> | 刚才跑过的 git 命令 |
| <kbd>h</kbd> 或 <kbd>?</kbd> | 所有的键 |

### 菜单键

按下后弹出一个带开关(如 `-F`)和动作的菜单,和 magit 的 transient 一样:

| 键 | 菜单 | 键 | 菜单 |
|---|---|---|---|
| <kbd>c</kbd> | 提交 | <kbd>b</kbd> | 分支 |
| <kbd>z</kbd> | 储藏 | <kbd>f</kbd> | 取回 |
| <kbd>F</kbd> | 拉取 | <kbd>P</kbd> | 推送 |
| <kbd>r</kbd> | 变基(含交互式) | <kbd>m</kbd> | 合并 |
| <kbd>A</kbd> | 拣选 | <kbd>V</kbd> | 回滚(revert) |
| <kbd>X</kbd> | 重置(reset) | <kbd>t</kbd> | 标签 |
| <kbd>M</kbd> | 远端 | <kbd>d</kbd> / <kbd>D</kbd> | diff |
| <kbd>L</kbd> | 历史参数 | <kbd>B</kbd> | bisect |
| <kbd>Z</kbd> | 工作树 | <kbd>o</kbd> / <kbd>O</kbd> | 子模块 / subtree |
| <kbd>C</kbd> | 克隆 | <kbd>w</kbd> / <kbd>W</kbd> | 补丁 |

**交互式变基**:在 todo 列表上按 <kbd>p</kbd> <kbd>r</kbd> <kbd>e</kbd> <kbd>s</kbd> <kbd>f</kbd> <kbd>d</kbd> 改动作(pick / reword / edit / squash / fixup / drop),<kbd>⌥↑</kbd> <kbd>⌥↓</kbd> 挪顺序。

::: warning 开关不会被记住
菜单里的开关**每次打开都重置为全关**。上一次推送用了 `-F` 强推,下一次不会悄悄沿用。
:::

`!` 和 `:`(直接敲一条 git 命令)是**刻意没做**的 —— 请去终端里跑。

## 和 AI 的改动配合

AI 每改完一轮,时间线上的改动清单里有「逐块看这一轮的 diff →」,能按块暂存或丢弃、逐行写评论,见 [对话 · 看这一轮改了什么](./chat#看这一轮改了什么)。审完再到 Git 面板里提交。
