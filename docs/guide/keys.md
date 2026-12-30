---
description: Selena 的快捷键有两套:现代系统键位和 Emacs 键位。按 Spacemacs 排的前缀键和提示面板、helm 与 magit、Emacs 编辑键、跳转和键盘宏,以及怎么改键。
---

# 键位

Selena 有两套快捷键,同时有效,不用切换:

| | 现代系统键位 | Emacs 键位 |
|---|---|---|
| mac 上用哪个修饰键 | <kbd>⌘</kbd> | <kbd>⌃</kbd> 和 <kbd>⌥</kbd>(<kbd>⌥</kbd> 就是 Meta) |
| 管什么 | 新建、关闭、保存、查找、切标签,和浏览器、别的 mac 应用一致 | 前缀键 <kbd>⌥M</kbd> 和提示面板、<kbd>⌥X</kbd>、<kbd>⌃X</kbd> 前缀、光标移动、kill-ring、helm、magit |
| 举例 | <kbd>⌘T</kbd> <kbd>⌘W</kbd> <kbd>⌘S</kbd> <kbd>⌘F</kbd> | <kbd>⌥M</kbd> <kbd>p</kbd> <kbd>f</kbd>、<kbd>⌃X</kbd> <kbd>⌃S</kbd>、<kbd>⌃K</kbd>、<kbd>⌥W</kbd> |
| 列在哪 | [常用快捷键](#common) | 本页其余各节 |

同一件事两边常常都有键:保存可以按 <kbd>⌘S</kbd>,也可以按 <kbd>⌃X</kbd> <kbd>⌃S</kbd>。习惯哪套用哪套,混着用也行;常用操作另外都有按钮。Emacs 这套照 Spacemacs 排,没用过也不用背,按下前缀键照着提示走。

本页写 mac 上的键。其他平台没有 <kbd>⌘</kbd>,系统键位用的就是 <kbd>Ctrl</kbd>,所以 <kbd>Ctrl</kbd> 先让给它:前缀键换成 <kbd>Ctrl+M</kbd>,[Emacs 编辑键](#emacs)默认不绑;两边不一样的单独列出。

## 前缀键与提示面板 {#which-key}

按下前缀键 <kbd>⌥M</kbd>(相当于 Spacemacs 的 <kbd>SPC</kbd> / <kbd>M-m</kbd>),停 0.4 秒弹出提示面板,列出下一个键能按什么。按得快就不弹。

<Shot name="whichkey" alt="按下 ⌥M 之后弹出的提示面板" caption="按下 ⌥M 之后:带 + 的是下一级分组" />

| 分组 | 管什么 | 分组 | 管什么 |
|---|---|---|---|
| <kbd>w</kbd> | 面板与布局 | <kbd>t</kbd> | 对话标签 |
| <kbd>b</kbd> | 标签,不分对话还是右侧 | <kbd>v</kbd> | 右侧标签 |
| <kbd>p</kbd> | 项目 | <kbd>l</kbd> | 切项目 |
| <kbd>f</kbd> | 文件 | <kbd>s</kbd> | 搜索 |
| <kbd>j</kbd> | 跳到… | <kbd>g</kbd> | 代码库(Git) |
| <kbd>a</kbd> | 待办与计时 | <kbd>c</kbd> | 对话与命令 |
| <kbd>m</kbd> | 模型、用心程度、工作方式 | <kbd>x</kbd> | 文字处理 |
| <kbd>e</kbd> | 诊断 | <kbd>k</kbd> | 键盘宏 |
| <kbd>r</kbd> | 找回 | <kbd>T</kbd> | 风格包 |
| <kbd>z</kbd> | 缩放 | <kbd>h</kbd> | 帮助 |

前缀后面直接按的单键:

| 键 | 作用 | 键 | 作用 |
|---|---|---|---|
| <kbd>⎵</kbd> | 运行命令(M-x) | <kbd>/</kbd> | 在项目里搜内容 |
| <kbd>&#42;</kbd> | 搜光标处的词 | <kbd>⇥</kbd> | 回到刚才那个对话 |
| <kbd>1</kbd>…<kbd>9</kbd> | 光标到第 N 块面板 | <kbd>0</kbd> | 光标到文件树 / 编辑器 |
| <kbd>'</kbd> | 光标到终端 | <kbd>;</kbd> | 注释 / 取消注释 |
| <kbd>u</kbd> | 重复几次(C-u) | <kbd>,</kbd> | 设置 |
| <kbd>?</kbd> | 全部键位 | | |

- 提示面板里按 <kbd>⌃H</kbd>,把所有分组一次全摊开。
- 按到一半停住超过 10 秒,自动退出;<kbd>Esc</kbd> 立刻退出。
- 开关、弹出延迟(0–2000 毫秒)、出现在哪边:<span class="ui-path">设置 → 输入 → 快捷键提示面板</span>。

## 从 Spacemacs 过来 {#spacemacs}

把 <kbd>SPC</kbd> 换成 <kbd>⌥M</kbd> 就行。常用的几条:

| Spacemacs | Selena | 作用 |
|---|---|---|
| `SPC SPC` | <kbd>⌥M</kbd> <kbd>⎵</kbd> 或 <kbd>⌥X</kbd> | 按名字运行命令 |
| `SPC p p` | <kbd>⌥M</kbd> <kbd>p</kbd> <kbd>p</kbd> | 切项目 |
| `SPC p f` | <kbd>⌥M</kbd> <kbd>p</kbd> <kbd>f</kbd> | 在项目里按文件名找 |
| `SPC f f` | <kbd>⌥M</kbd> <kbd>f</kbd> <kbd>f</kbd> 或 <kbd>⌃X</kbd> <kbd>⌃F</kbd> | 一级一级走目录找文件,没有的就新建 |
| `SPC f s` | <kbd>⌥M</kbd> <kbd>f</kbd> <kbd>s</kbd> | 保存 |
| `SPC f t` | <kbd>⌥M</kbd> <kbd>f</kbd> <kbd>t</kbd> | 在文件树里定位当前文件 |
| `SPC f y y` | <kbd>⌥M</kbd> <kbd>f</kbd> <kbd>y</kbd> <kbd>y</kbd> | 复制当前文件的路径 |
| `SPC b b` | <kbd>⌥M</kbd> <kbd>b</kbd> <kbd>b</kbd> | 一个框找对话、文件和命令(helm-mini) |
| `SPC b s` | <kbd>⌥M</kbd> <kbd>b</kbd> <kbd>s</kbd> | 草稿纸 |
| `SPC /` | <kbd>⌥M</kbd> <kbd>/</kbd> | 在项目里搜内容(helm-ag) |
| `SPC s s` | <kbd>⌥M</kbd> <kbd>s</kbd> <kbd>s</kbd> | 在当前对话里列出全部命中(helm-swoop) |
| `SPC j j` | <kbd>⌥M</kbd> <kbd>j</kbd> <kbd>j</kbd> | avy 跳转 |
| `SPC g s` | <kbd>⌥M</kbd> <kbd>g</kbd> <kbd>s</kbd> | magit 状态页 |
| `SPC w h/j/k` | <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>h</kbd> / <kbd>j</kbd> / <kbd>k</kbd> | 光标到左 / 下 / 上那块面板 |
| `SPC w d` | <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>d</kbd> | 收起光标所在的面板 |
| `SPC w m` | <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>m</kbd> | 光标所在那块占满 / 还原 |
| `SPC w u` | <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>u</kbd> | 撤回上一次面板变动 |
| `SPC r l` | <kbd>⌥M</kbd> <kbd>r</kbd> <kbd>l</kbd> | 把上一块 helm 面板开回来 |
| `SPC T s` / `SPC T n` | <kbd>⌥M</kbd> <kbd>T</kbd> <kbd>s</kbd> / <kbd>⌥M</kbd> <kbd>T</kbd> <kbd>n</kbd> | 换风格包 |
| `SPC h d k` | <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>d</kbd> <kbd>k</kbd> 或 <kbd>⌃H</kbd> <kbd>k</kbd> | 这个键是干什么的 |

有几处和 Spacemacs 不同:

- <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>l</kbd> 是对话历史栏;光标往右用 <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>→</kbd>。
- <kbd>⌥M</kbd> <kbd>g</kbd> 组里 <kbd>p</kbd> 是推送、<kbd>l</kbd> 是拉取、<kbd>f</kbd> 是取回。
- <kbd>⌥M</kbd> <kbd>g</kbd> <kbd>S</kbd> 是先问你暂存哪几个文件。
- 编辑是 Emacs 风格,没有 Vim 模式。

## helm:找东西的面板 {#helm}

<Shot name="helm-ag" alt="在项目里搜 coupon,按文件列出命中" caption="⌥M / 在项目里搜 coupon" />

| 键 | 打开什么 |
|---|---|
| <kbd>⌥M</kbd> <kbd>b</kbd> <kbd>b</kbd> | 打开着的对话、项目文件、命令,一个框里找;`@词` 是在对话内容里找 |
| <kbd>⌥M</kbd> <kbd>/</kbd> | 在项目里搜内容,按文件分组 |
| <kbd>⌥M</kbd> <kbd>&#42;</kbd> | 拿光标处的词去搜 |
| <kbd>⌥M</kbd> <kbd>s</kbd> <kbd>s</kbd> | 在当前对话里列出全部命中 |
| <kbd>⌥M</kbd> <kbd>p</kbd> <kbd>f</kbd> | 项目里按文件名找 |
| <kbd>⌥M</kbd> <kbd>p</kbd> <kbd>r</kbd> | 最近打开过的文件 |
| <kbd>⌃X</kbd> <kbd>⌃F</kbd> | 走目录找文件 |
| <kbd>⌃X</kbd> <kbd>⌃L</kbd> | 改动的文件、分支、储藏(helm-ls-git) |
| <kbd>⌥X</kbd> | 命令,后面标着它的键 |

面板里:

| 键 | 作用 |
|---|---|
| <kbd>⌃N</kbd> / <kbd>⌃P</kbd> | 上下选 |
| <kbd>⌃O</kbd> | 跳到下一组 |
| <kbd>⇥</kbd> | 先看一眼,面板不关 |
| <kbd>⌃Z</kbd> | 这一条还能怎么用(动作列表) |
| <kbd>⌃⎵</kbd> | 标记,多选之后一起处理 |
| <kbd>⌃C</kbd> <kbd>⌃E</kbd> | 项目搜索里:把全部命中摊成一页直接改,<kbd>⌃C</kbd> <kbd>⌃C</kbd> 一次写回各个文件 |

## magit

<kbd>⌥M</kbd> <kbd>g</kbd> <kbd>s</kbd> 或 <kbd>⌃X</kbd> <kbd>g</kbd> 打开状态页,里面的键照 magit 4.5 来:<kbd>s</kbd> 暂存、<kbd>u</kbd> 取消暂存、<kbd>c</kbd> <kbd>c</kbd> 提交、<kbd>P</kbd> 推送菜单、<kbd>r</kbd> 变基菜单、<kbd>?</kbd> 全部命令。完整的表在 [Git 面板](./git#magit-版)。

## ⌃X 与其他 Emacs 前缀 {#ctrl-x}

<kbd>⌃X</kbd> <kbd>⌃H</kbd> <kbd>⌥G</kbd> <kbd>⌥S</kbd> 是另外几个前缀,停一下同样会弹提示面板。终端里它们归终端自己用。

| 键 | 作用 |
|---|---|
| <kbd>⌃X</kbd> <kbd>⌃F</kbd> / <kbd>⌃X</kbd> <kbd>⌃S</kbd> / <kbd>⌃X</kbd> <kbd>⌃W</kbd> | 找文件 / 保存 / 另存为 |
| <kbd>⌃X</kbd> <kbd>b</kbd> / <kbd>⌃X</kbd> <kbd>k</kbd> | 一个框找任何东西 / 关掉当前标签 |
| <kbd>⌃X</kbd> <kbd>o</kbd> | 光标换到下一块面板 |
| <kbd>⌃X</kbd> <kbd>0</kbd> / <kbd>⌃X</kbd> <kbd>1</kbd> / <kbd>⌃X</kbd> <kbd>3</kbd> | 收起这块 / 这块占满 / 打开右侧面板 |
| <kbd>⌃X</kbd> <kbd>g</kbd> | magit 状态页 |
| <kbd>⌃X</kbd> <kbd>v</kbd> <kbd>l</kbd> | 当前文件的提交历史 |
| <kbd>⌃X</kbd> <kbd>p</kbd> <kbd>p</kbd> / <kbd>⌃X</kbd> <kbd>p</kbd> <kbd>f</kbd> / <kbd>⌃X</kbd> <kbd>p</kbd> <kbd>g</kbd> | 切项目 / 项目里找文件 / 项目里搜 |
| <kbd>⌃X</kbd> <kbd>r</kbd> <kbd>m</kbd> / <kbd>⌃X</kbd> <kbd>r</kbd> <kbd>b</kbd> / <kbd>⌃X</kbd> <kbd>r</kbd> <kbd>l</kbd> | 记书签 / 跳到书签 / 书签列表 |
| <kbd>⌃X</kbd> <kbd>h</kbd> / <kbd>⌃X</kbd> <kbd>⌃X</kbd> | 全选 / 跳到选区另一头 |
| <kbd>⌃X</kbd> <kbd>u</kbd> / <kbd>⌃X</kbd> <kbd>z</kbd> | 撤销 / 重复上一条命令 |
| <kbd>⌃H</kbd> <kbd>k</kbd> / <kbd>⌃H</kbd> <kbd>b</kbd> / <kbd>⌃H</kbd> <kbd>m</kbd> / <kbd>⌃H</kbd> <kbd>l</kbd> | 这个键是什么 / 全部键位 / 这块面板能按什么 / 最近按过的键 |
| <kbd>⌥G</kbd> <kbd>g</kbd> / <kbd>⌥G</kbd> <kbd>n</kbd> / <kbd>⌥G</kbd> <kbd>p</kbd> | 转到第几行 / 下一条诊断 / 上一条诊断 |

<kbd>⌃C</kbd> 只在 mac 上是前缀(其他平台上它是复制):

| 键 | 作用 |
|---|---|
| <kbd>⌃C</kbd> <kbd>⌃C</kbd> | 发送 |
| <kbd>⌃C</kbd> <kbd>⌃K</kbd> | 停下正在写的回答 |
| <kbd>⌃C</kbd> <kbd>⌃P</kbd> / <kbd>⌃C</kbd> <kbd>⌃N</kbd> | 对话里的上 / 下一条提问 |
| <kbd>⌃C</kbd> <kbd>c</kbd> / <kbd>⌃C</kbd> <kbd>a</kbd> | 记一条待办 / 跳到待办 |

## 不知道按什么 {#help}

| 键 | 作用 |
|---|---|
| <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>k</kbd> | 按一个键,告诉你它是干什么的 |
| <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>b</kbd> | 全部键位(打开设置里那张表) |
| <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>m</kbd> | 光标所在的面板能按什么 |
| <kbd>?</kbd> | 在文件树、待办、Git 这类列表面板里,同上 |

## 常用快捷键 {#common}

系统键位这一套,连同几条没有对应系统键的常用操作。

| 功能 | mac | 其他平台 |
|---|---|---|
| 运行命令(M-x) | <kbd>⌥X</kbd> | <kbd>Ctrl+M</kbd> <kbd>Space</kbd> |
| 新建 / 关闭 / 重开对话 | <kbd>⌘T</kbd> / <kbd>⌘W</kbd> / <kbd>⌘⇧T</kbd> | <kbd>Ctrl+T</kbd> / <kbd>Ctrl+W</kbd> / <kbd>Ctrl+Shift+T</kbd> |
| 左 / 右一个对话 | <kbd>⌘⇧[</kbd> / <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+[</kbd> / <kbd>Ctrl+Shift+]</kbd> |
| 第 N 个对话 | <kbd>⌘1</kbd>…<kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd>…<kbd>Ctrl+9</kbd> |
| 第 N 个右侧标签 | <kbd>⌥M</kbd> <kbd>v</kbd> <kbd>1</kbd>…<kbd>9</kbd> | <kbd>Ctrl+M</kbd> <kbd>v</kbd> <kbd>1</kbd>…<kbd>9</kbd> |
| 关闭 / 重开右侧标签 | <kbd>⌃⇧W</kbd> / <kbd>⌃⇧T</kbd> | <kbd>Ctrl+Shift+W</kbd> / <kbd>Ctrl+Shift+U</kbd> |
| 第 N 个项目 | <kbd>⌘⌥1</kbd>…<kbd>⌘⌥9</kbd> | <kbd>Ctrl+Alt+1</kbd>…<kbd>Ctrl+Alt+9</kbd> |
| 下 / 上一个项目 | <kbd>⌘/</kbd> / <kbd>⌘⇧/</kbd> | <kbd>Ctrl+/</kbd> / <kbd>Ctrl+Shift+/</kbd> |
| 项目工具条 / 对话历史栏 / 右侧面板 / 底部终端 | <kbd>⌘⌥T</kbd> / <kbd>⌘⌥L</kbd> / <kbd>⌘⌥R</kbd> / <kbd>⌘⌥B</kbd> | <kbd>Ctrl+Alt</kbd> 加同一个字母 |
| 右侧面板铺满 | <kbd>⌘⌥⇧R</kbd> | <kbd>Ctrl+Alt+Shift+R</kbd> |
| 文档全屏阅读 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |
| 布局:专注 / 开发 / 全开 | <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>f</kbd> / <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>D</kbd> / <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>a</kbd> | 前缀换成 <kbd>Ctrl+M</kbd> |
| 助理面板 | <kbd>⌘.</kbd> | <kbd>Ctrl+.</kbd> |
| 聚焦输入框 / 放大输入框 | <kbd>⌘I</kbd> / <kbd>⌘E</kbd> | <kbd>Ctrl+I</kbd> / <kbd>Ctrl+E</kbd> |
| 切换权限模式 | <kbd>⇧Tab</kbd> | <kbd>Shift+Tab</kbd> |
| 在这一屏里找 | <kbd>⌘F</kbd> | <kbd>Ctrl+F</kbd> |
| 跳转(avy) | <kbd>⌘J</kbd> | <kbd>Ctrl+J</kbd> |
| 保存 / 新建文件 | <kbd>⌘S</kbd> / <kbd>⌘N</kbd> | <kbd>Ctrl+S</kbd> / <kbd>Ctrl+N</kbd> |
| 跳到定义 / 跳回 / 再跳回去 | <kbd>⌥.</kbd> / <kbd>⌥,</kbd> / <kbd>⌃⌥,</kbd> | <kbd>Alt+.</kbd> / <kbd>Alt+,</kbd> / <kbd>Alt+/</kbd> |
| 找引用 / 改名 | <kbd>⌥⇧/</kbd> / <kbd>⌥⇧R</kbd> | <kbd>Alt+Shift+/</kbd> / <kbd>Alt+Shift+R</kbd> |
| 到最上面 / 最下面 | <kbd>⌥⇧,</kbd> / <kbd>⌥⇧.</kbd> | <kbd>Alt+Shift+,</kbd> / <kbd>Alt+Shift+.</kbd> |
| 下一屏 / 上一屏 | <kbd>⌃V</kbd> / <kbd>⌥V</kbd> | <kbd>Alt+V</kbd> / <kbd>Alt+Shift+V</kbd> |
| 取消 | <kbd>Esc</kbd> / <kbd>⌃G</kbd> | <kbd>Esc</kbd> / <kbd>Ctrl+G</kbd> |
| 设置 | <kbd>⌘,</kbd> | <kbd>Ctrl+,</kbd> |

## Emacs 编辑键 {#emacs}

输入框、代码编辑器和草稿纸里都能用。**只在 mac 上默认绑定**:其他平台上 <kbd>Ctrl</kbd> 组合要留给复制粘贴,想用可以在设置里自己绑。

| 键 | 作用 |
|---|---|
| <kbd>⌃F</kbd> <kbd>⌃B</kbd> <kbd>⌃N</kbd> <kbd>⌃P</kbd> <kbd>⌃A</kbd> <kbd>⌃E</kbd> | 按字、按行移动,行首、行尾 |
| <kbd>⌥F</kbd> <kbd>⌥B</kbd> / <kbd>⌥A</kbd> <kbd>⌥E</kbd> / <kbd>⌥&#123;</kbd> <kbd>⌥&#125;</kbd> | 按词 / 按句 / 按段移动 |
| <kbd>⌃⌥F</kbd> <kbd>⌃⌥B</kbd> <kbd>⌃⌥U</kbd> <kbd>⌃⌥D</kbd> | 按括号、引号成段移动,往外 / 往里一层 |
| <kbd>⌃⎵</kbd> / <kbd>⌥H</kbd> | 设标记开始选 / 选中这一段 |
| <kbd>⌃K</kbd> <kbd>⌃W</kbd> <kbd>⌥W</kbd> <kbd>⌥D</kbd> | 剪到行尾 / 剪切 / 复制 / 剪掉后面一个词 |
| <kbd>⌃Y</kbd> / <kbd>⌥Y</kbd> | 粘贴 / 换成上一条;单独按 <kbd>⌥Y</kbd> 打开剪贴历史 |
| <kbd>⌃/</kbd> / <kbd>⌃⇧/</kbd> | 撤销 / 重做 |
| <kbd>⌃U</kbd> / <kbd>⌃0</kbd>…<kbd>⌃9</kbd> / <kbd>⌃-</kbd> | 重复几次 / 反着来:<kbd>⌃5</kbd> <kbd>⌃N</kbd> 下移五行 |
| <kbd>⌃S</kbd> | 列出全部命中,边打边筛(对话、编辑器、草稿纸、文档) |
| <kbd>⌃R</kbd> / <kbd>⌃⌥S</kbd> / <kbd>⌃⌥%</kbd> | 往上边打边找 / 按正则找 / 逐个问的替换 |
| <kbd>⌃⇧.</kbd> <kbd>⌃⇧,</kbd> / <kbd>⌃⇧C</kbd> | 多光标:下 / 上一处同样的字 / 选中的每一行 |
| <kbd>⌥U</kbd> <kbd>⌥L</kbd> <kbd>⌥C</kbd> / <kbd>⌃T</kbd> <kbd>⌥T</kbd> | 改大小写 / 对调字、词 |
| <kbd>⌥/</kbd> | 补全写了一半的词,从前文、对话和打开的文件里找 |
| <kbd>⌥;</kbd> / <kbd>⌃⌥&#92;</kbd> | 注释 / 重排缩进 |
| <kbd>⌃L</kbd> / <kbd>⌥R</kbd> | 把光标那行滚到中间 / 光标去屏幕正中 |
| <kbd>⌃J</kbd> | 换行,不发送 |

剪贴历史(kill-ring)存 60 条,和系统剪贴板互通。

## avy 跳转

<kbd>⌘J</kbd> 或 <kbd>⌥M</kbd> <kbd>j</kbd> <kbd>j</kbd> 后打两个字符,屏幕上所有匹配的位置会标上字母,再按那个字母就跳过去。汉字按拼音首字母算:想跳到「周报」,打 <kbd>z</kbd> <kbd>b</kbd>。

<kbd>⌥M</kbd> <kbd>j</kbd> 组里还有:<kbd>i</kbd> 输入框、<kbd>c</kbd> 对话、<kbd>e</kbd> 编辑器、<kbd>t</kbd> 终端、<kbd>g</kbd> Git、<kbd>h</kbd> 历史、<kbd>a</kbd> 等你答复的卡片、<kbd>s</kbd> 当前文件的符号、<kbd>l</kbd> 走过的位置。

## 文字处理 {#text}

| 键 | 作用 |
|---|---|
| <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>a</kbd> <kbd>a</kbd> / <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>a</kbd> <kbd>=</kbd> / <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>a</kbd> <kbd>r</kbd> | 对齐等号和冒号 / 只对齐等号 / 按正则对齐 |
| <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>i</kbd> <kbd>i</kbd> | 连着换命名写法:驼峰、下划线、短横线、全大写 |
| <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>l</kbd> <kbd>s</kbd> / <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>l</kbd> <kbd>d</kbd> / <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>l</kbd> <kbd>u</kbd> | 行排序 / 复制一行 / 去重 |
| <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>.</kbd> | 连着上下挪行、左右挪词 |
| <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>x</kbd> | 跑当前文件,选中了就只跑选中的那段 |
| <kbd>⌥M</kbd> <kbd>x</kbd> <kbd>o</kbd> | 打开光标处的链接 |

## 键盘宏 {#macro}

| 键 | 作用 |
|---|---|
| <kbd>⌃X</kbd> <kbd>(</kbd> / <kbd>⌃X</kbd> <kbd>)</kbd> 或 <kbd>F3</kbd> / <kbd>F4</kbd> | 开始 / 停止录制 |
| <kbd>⌃X</kbd> <kbd>e</kbd> | 重放,接着按 <kbd>e</kbd> 继续 |
| <kbd>⌥M</kbd> <kbd>k</kbd> <kbd>n</kbd> / <kbd>⌥M</kbd> <kbd>k</kbd> <kbd>r</kbd> | 重放 N 遍 / 选中的每一行放一遍 |
| <kbd>⌥M</kbd> <kbd>k</kbd> <kbd>w</kbd> / <kbd>⌥M</kbd> <kbd>k</kbd> <kbd>l</kbd> | 起名存下来 / 从存过的里挑一个放 |

## 底栏问话

改名、输入路径、选项目这类「在底部问你一句话」的地方共用一套输入框。<kbd>⌥P</kbd> / <kbd>⌥N</kbd> 翻历史,<kbd>⌥R</kbd> 在历史里搜(mac)。

## Esc:一层一层往外撤

<kbd>Esc</kbd> 永远有效,<kbd>⌃G</kbd> 是可以改绑的第二个取消键。每按一次,从最里层往外撤一层:

```mermaid
flowchart LR
  A["底栏问话"] --> B["就地编辑(改名等)"] --> C["浮层"] --> D["子面板(待办详情)"] --> E["面板(草稿纸、Git 菜单)"] --> F["前缀键等待"] --> G["临时模式"] --> H["正在录的语音"] --> I["底栏提示"]
```

- 焦点在哪个浮窗里,先撤那个。
- 输入法正在组字时按 <kbd>Esc</kbd>,只收候选框。
- **权限确认卡上的 <kbd>Esc</kbd> 不会替你点「拒绝」**——权限卡不在这条链上,得明确按按钮或 <kbd>n</kbd>。

## 改键

<span class="ui-path">设置 → 输入 → 快捷键</span>:每一条都能录新键或清空(= 解绑),前缀后面的那一串也能改。录到系统保留的组合会提醒你,但仍允许保存。
