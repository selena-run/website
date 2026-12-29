# 键位

Selena 是**键盘优先**的:几乎每个操作都有键,而且键位体系借鉴了 Emacs —— 一个前缀键加一串字母,配上随时弹出的提示面板,不用死记。

本页写法:mac 用 <kbd>⌘</kbd> <kbd>⌥</kbd> <kbd>⌃</kbd> <kbd>⇧</kbd>;其他平台把 <kbd>⌘</kbd> 换成 <kbd>Ctrl</kbd>,前缀键 <kbd>⌥M</kbd> 换成 <kbd>Ctrl+M</kbd>。两边不一样的地方单独列出。

## 前缀键与提示面板

按下**前缀键** <kbd>⌥M</kbd>(其他平台 <kbd>Ctrl+M</kbd>),会弹出一块**提示面板**,列出接下来能按的键。按到一半停住超过 10 秒,自动退出。

| 分组 | 管什么 | 分组 | 管什么 |
|---|---|---|---|
| <kbd>w</kbd> | 面板与布局 | <kbd>t</kbd> | 对话标签 |
| <kbd>v</kbd> | 右侧标签 | <kbd>p</kbd> | 项目 |
| <kbd>j</kbd> | 跳到… | <kbd>g</kbd> | 代码库(Git) |
| <kbd>m</kbd> | 模型 | <kbd>c</kbd> | 消息 |
| <kbd>f</kbd> | 文件 | <kbd>k</kbd> | 键盘宏 |
| <kbd>a</kbd> | 待办 | <kbd>h</kbd> | 帮助 |

前缀后直接按的单键:<kbd>x</kbd>(运行命令,即 M-x)、<kbd>b</kbd>(一个框找任何东西)、<kbd>/</kbd>(项目内搜索)、<kbd>s</kbd>(草稿纸)、<kbd>,</kbd>(设置)。

提示面板的开关、弹出延迟、位置在 <span class="ui-path">设置 → 输入 → 快捷键提示面板</span>。

## 不知道按什么?

| 键 | 作用 |
|---|---|
| <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>k</kbd> | 按一个键,告诉你它是干什么的 |
| <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>b</kbd> | 全部键位(打开设置里那张表) |
| <kbd>⌥M</kbd> <kbd>h</kbd> <kbd>m</kbd> | 这块面板能按什么 |
| <kbd>?</kbd> | 在文件树、待办、Git 这类列表面板里,同上 |

## 常用快捷键

| 功能 | mac | 其他平台 |
|---|---|---|
| 运行命令(M-x) | <kbd>⌥X</kbd> | <kbd>Ctrl+M</kbd> <kbd>x</kbd> |
| 新建 / 关闭 / 重开对话 | <kbd>⌘T</kbd> / <kbd>⌘W</kbd> / <kbd>⌘⇧T</kbd> | <kbd>Ctrl+T</kbd> / <kbd>Ctrl+W</kbd> / <kbd>Ctrl+Shift+T</kbd> |
| 左 / 右一个对话 | <kbd>⌘⇧[</kbd> / <kbd>⌘⇧]</kbd> | <kbd>Ctrl+Shift+[</kbd> / <kbd>]</kbd> |
| 第 N 个对话 | <kbd>⌘1</kbd>…<kbd>⌘9</kbd> | <kbd>Ctrl+1</kbd>…<kbd>9</kbd> |
| 第 N 个右侧标签 | <kbd>⌃1</kbd>…<kbd>⌃9</kbd> | <kbd>Ctrl+Shift+1</kbd>…<kbd>9</kbd> |
| 关闭 / 重开右侧标签 | <kbd>⌃⇧W</kbd> / <kbd>⌃⇧T</kbd> | <kbd>Ctrl+Shift+W</kbd> / <kbd>Ctrl+Shift+U</kbd> |
| 第 N 个项目 | <kbd>⌘⌥1</kbd>…<kbd>9</kbd> | <kbd>Ctrl+Alt+1</kbd>…<kbd>9</kbd> |
| 下 / 上一个项目 | <kbd>⌘/</kbd> / <kbd>⌘⇧/</kbd> | <kbd>Ctrl+/</kbd> / <kbd>Ctrl+Shift+/</kbd> |
| 项目工具条 / 对话历史栏 / 右侧面板 / 底部终端 | <kbd>⌘⌥T</kbd> / <kbd>⌘⌥L</kbd> / <kbd>⌘⌥R</kbd> / <kbd>⌘⌥B</kbd> | <kbd>Ctrl+Alt+</kbd>同字母 |
| 右侧面板铺满 | <kbd>⌘⌥⇧R</kbd> | <kbd>Ctrl+Alt+Shift+R</kbd> |
| 文档全屏阅读 | <kbd>⌘⇧F</kbd> | <kbd>Ctrl+Shift+F</kbd> |
| 布局:专注 / 开发 / 全开 | <kbd>⌥M</kbd> <kbd>w</kbd> <kbd>f</kbd> / <kbd>d</kbd> / <kbd>a</kbd> | 前缀换 <kbd>Ctrl+M</kbd> |
| 助理面板 | <kbd>⌘.</kbd> | <kbd>Ctrl+.</kbd> |
| 聚焦输入框 / 放大输入框 | <kbd>⌘I</kbd> / <kbd>⌘E</kbd> | <kbd>Ctrl+I</kbd> / <kbd>Ctrl+E</kbd> |
| 切换权限模式 | <kbd>⇧Tab</kbd> | <kbd>Shift+Tab</kbd> |
| 在这一屏里找 | <kbd>⌘F</kbd> | <kbd>Ctrl+F</kbd> |
| 跳转(avy) | <kbd>⌘J</kbd> | <kbd>Ctrl+J</kbd> |
| 保存 / 新建文件 | <kbd>⌘S</kbd> / <kbd>⌘N</kbd> | <kbd>Ctrl+S</kbd> / <kbd>Ctrl+N</kbd> |
| 跳到定义 / 跳回 / 再跳回去 | <kbd>⌥.</kbd> / <kbd>⌥,</kbd> / <kbd>⌥/</kbd> | <kbd>Alt+</kbd>同键 |
| 找引用 / 改名 | <kbd>⌥⇧/</kbd> / <kbd>⌥⇧R</kbd> | <kbd>Alt+Shift+</kbd>同键 |
| 按文件名打开 | <kbd>⌃X</kbd> <kbd>⌃F</kbd> | 同左 |
| 到最上面 / 最下面 | <kbd>⌥⇧,</kbd> / <kbd>⌥⇧.</kbd> | <kbd>Alt+Shift+,</kbd> / <kbd>.</kbd> |
| 下一屏 / 上一屏 | <kbd>⌃V</kbd> / <kbd>⌥V</kbd> | <kbd>Alt+V</kbd> / <kbd>Alt+Shift+V</kbd> |
| 取消 | <kbd>Esc</kbd> / <kbd>⌃G</kbd> | <kbd>Esc</kbd> / <kbd>Ctrl+G</kbd> |
| 设置 | <kbd>⌘,</kbd> | <kbd>Ctrl+,</kbd> |
| 关闭窗口 | <kbd>⌥⌘W</kbd> | — |

## Emacs 风格的编辑键

**只在 mac 上默认绑定**(其他平台上 <kbd>Ctrl</kbd> 组合要留给复制粘贴等系统习惯,可以在设置里自己绑):

| 键 | 作用 |
|---|---|
| <kbd>⌃F</kbd> <kbd>⌃B</kbd> <kbd>⌃N</kbd> <kbd>⌃P</kbd> <kbd>⌃A</kbd> <kbd>⌃E</kbd> | 光标前 / 后 / 下 / 上 / 行首 / 行尾 |
| <kbd>⌥F</kbd> <kbd>⌥B</kbd> | 按词前后移 |
| <kbd>⌃K</kbd> <kbd>⌃W</kbd> <kbd>⌥W</kbd> | 剪到行尾 / 剪切 / 复制 |
| <kbd>⌃Y</kbd> <kbd>⌥Y</kbd> | 粘贴 / 往回翻剪贴历史 |
| <kbd>⌃S</kbd> <kbd>⌃R</kbd> | 边打边找(向后 / 向前) |

剪贴历史(kill-ring)最多存 60 条,和系统剪贴板互通。

## avy 跳转

<kbd>⌘J</kbd> 后打两个字符,屏幕上所有匹配的位置会标上字母,再按那个字母就跳过去。**汉字按拼音首字母算**:想跳到「周报」,打 <kbd>z</kbd> <kbd>b</kbd>。

## 底栏问话

所有「在底部问你一句话」的地方(改名、输入路径、选项目……)共用同一套输入框,<kbd>⌥P</kbd> / <kbd>⌥N</kbd> 翻历史。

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

<span class="ui-path">设置 → 输入 → 快捷键</span>:每一条都能录新键或清空(= 解绑)。录到系统保留的组合会提醒你,但仍允许保存。
