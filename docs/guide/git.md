---
description: Selena 的 Git 面板:magit 风格的单键操作,按行暂存、提交、日志、变基和推拉。
---

# Git 面板

Selena 有两套 Git 界面,操作同一个仓库,按习惯选:

- **鼠标版**:「代码」面板左列的 **Git** 档,常用操作都有按钮。
- **magit 版**:键盘优先,单键完成几乎所有操作,铺满整块主区。用过 Emacs magit 的人会很熟悉。

<Shot name="git" alt="magit 风格的 Git 面板" />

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
| 打开状态页 | <kbd>⌥M</kbd> <kbd>g</kbd> <kbd>s</kbd> 或 <kbd>⌃X</kbd> <kbd>g</kbd> |
| 直接进某个操作 | <kbd>⌥M</kbd> <kbd>g</kbd> 再按 <kbd>S</kbd> 暂存哪几个文件 / <kbd>c</kbd> 提交 / <kbd>p</kbd> 推送 / <kbd>l</kbd> 拉取 / <kbd>f</kbd> 取回 / <kbd>b</kbd> 分支菜单 |
| 当前文件的提交历史 | <kbd>⌃X</kbd> <kbd>v</kbd> <kbd>l</kbd> |
| 用鼠标 | Git 档里的 ⌨ 按钮 |
| 退出 | <kbd>q</kbd> |

不需要先打开右侧面板。(非 mac 平台前缀键是 <kbd>Ctrl+M</kbd>。)

键位和菜单取自 magit 4.5,用过 magit 的话按原来的习惯来就行。

### 直接按的键

| 键 | 作用 |
|---|---|
| <kbd>s</kbd> / <kbd>u</kbd> | 暂存 / 取消暂存。光标在哪一块就作用于哪一块:文件、hunk,或选中的几行 |
| <kbd>S</kbd> / <kbd>U</kbd> | 暂存全部已跟踪的改动 / 全部取消暂存 |
| <kbd>k</kbd> | 丢弃光标处的改动(**不可逆**) |
| <kbd>a</kbd> / <kbd>v</kbd> | 把光标处的改动应用到工作区 / 反向应用 |
| <kbd>⏎</kbd> | 打开光标处的东西:文件、提交、储藏 |
| <kbd>⎵</kbd> | 在旁边看光标处的提交或改动,接着按往下翻 |
| <kbd>Tab</kbd> / <kbd>⇧Tab</kbd> | 折叠、展开这一段 / 所有段 |
| <kbd>1</kbd>–<kbd>4</kbd> / <kbd>⌥1</kbd>–<kbd>⌥4</kbd> | 这一段 / 整页折到第 N 层 |
| <kbd>n</kbd> / <kbd>p</kbd> | 下 / 上一段 |
| <kbd>⌥N</kbd> / <kbd>⌥P</kbd> | 同层的下 / 上一段 |
| <kbd>^</kbd> | 跳到上一层 |
| <kbd>+</kbd> / <kbd>-</kbd> / <kbd>0</kbd> | diff 多看几行上下文 / 少看几行 / 恢复 |
| <kbd>j</kbd> | 跳到某一节(未暂存、已暂存、储藏、未推送……) |
| <kbd>x</kbd> | 把当前分支重置到某个提交 |
| <kbd>K</kbd> / <kbd>R</kbd> / <kbd>i</kbd> | 取消跟踪 / 改名 / 加进忽略 |
| <kbd>g</kbd> | 刷新 |
| <kbd>$</kbd> | 刚才跑过的 git 命令和输出 |
| <kbd>?</kbd> 或 <kbd>h</kbd> | 全部命令 |

### 菜单键

按下后弹出一个带开关(如 `--force-with-lease`)和动作的菜单,和 magit 的 transient 一样:

| 键 | 菜单 | 键 | 菜单 |
|---|---|---|---|
| <kbd>c</kbd> | 提交(修补、fixup、改说明) | <kbd>b</kbd> | 分支 |
| <kbd>l</kbd> | 日志,<kbd>l</kbd> <kbd>l</kbd> 看当前分支 | <kbd>d</kbd> | diff |
| <kbd>z</kbd> | 储藏 | <kbd>f</kbd> | 取回 |
| <kbd>F</kbd> | 拉取 | <kbd>P</kbd> | 推送 |
| <kbd>r</kbd> | 变基(含交互式) | <kbd>m</kbd> | 合并 |
| <kbd>A</kbd> | 拣选 | <kbd>V</kbd> | 回滚(revert) |
| <kbd>X</kbd> | 重置(reset) | <kbd>t</kbd> | 标签 |
| <kbd>y</kbd> | 所有分支和标签 | <kbd>Y</kbd> | 还没进上游的提交 |
| <kbd>M</kbd> | 远端 | <kbd>B</kbd> | bisect |
| <kbd>E</kbd> | 解决冲突、对比 | <kbd>Z</kbd> | 工作树 |
| <kbd>o</kbd> / <kbd>O</kbd> | 子模块 / subtree | <kbd>w</kbd> / <kbd>W</kbd> | 应用补丁 / 导出补丁 |
| <kbd>T</kbd> | 备注(notes) | <kbd>C</kbd> | 克隆 |

**写提交说明**:<kbd>⌃C</kbd> <kbd>⌃C</kbd> 提交,<kbd>⌃C</kbd> <kbd>⌃K</kbd> 放弃。

**交互式变基**:在 todo 列表上按 <kbd>c</kbd> pick、<kbd>r</kbd> reword、<kbd>e</kbd> edit、<kbd>s</kbd> squash、<kbd>f</kbd> fixup、<kbd>d</kbd> drop、<kbd>x</kbd> exec,<kbd>⌥↑</kbd> <kbd>⌥↓</kbd> 或 <kbd>⌥P</kbd> <kbd>⌥N</kbd> 挪顺序。

::: tip 菜单里的开关
选过的开关只管这一次,上一次推送用了强推,下一次不会悄悄沿用。想一直带着:菜单里按 <kbd>⌃X</kbd> <kbd>s</kbd> 记到关掉 Selena 为止,<kbd>⌃X</kbd> <kbd>⌃S</kbd> 长期保存,<kbd>⌃X</kbd> <kbd>⌃K</kbd> 恢复默认。
:::

直接敲一条 git 命令(<kbd>:</kbd> 和 <kbd>!</kbd> 里的那几项)**刻意没做**,请去终端里跑。

## 和 AI 的改动配合

AI 每改完一轮,时间线上的改动清单里有「逐块看这一轮的 diff →」,能按块暂存或丢弃、逐行写评论,见 [对话 · 看这一轮改了什么](./chat#看这一轮改了什么)。审完再到 Git 面板里提交。
