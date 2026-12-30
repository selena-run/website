// 首页产品截图 —— 从Selena 源码树(.research/os)的构建产物起真应用,种虚构数据,逐张截图。
//
// ── 怎么跑 ──────────────────────────────────────────────────────────────────
//
//   # 0) 一次性准备(源码树没有 node_modules / out/;.research/ 已在 .gitignore 里):
//   mkdir -p .research/os && git -C <Selena 仓库> archive <提交> | tar -x -C .research/os
//   cd .research/os
//   ln -s <Selena 仓库>/node_modules node_modules          # 只软链,不改那边任何东西
//   npm run build:harness-node
//   SELENA_BUILD_TARGETS=main,preload,renderer node scripts/vite-build.mjs electron
//   node scripts/vendor-renderer.mjs && node scripts/vite-build.mjs mobile
//   node -e "import('./scripts/build-stamp.mjs').then(m=>m.writeBuildStamp(process.cwd()))"
//   node --input-type=module -e "import {buildFreshness} from './e2e/build-if-stale.mjs';import {writeFileSync} from 'fs';writeFileSync('out/.build-stamp',String(buildFreshness().srcNewest))"
//   node scripts/build-plugins.mjs --if-stale
//   (等价于 `npm run build` 去掉 typecheck;最后两行就是 e2e/build-if-stale.mjs 在 build 成功后写的那份 stamp)
//
//   # 1) 截图(在 selena-site 根目录):
//   node scripts/shots/take-shots.mjs                 # 全部
//   SHOTS=main,git node scripts/shots/take-shots.mjs  # 只截点名的几张(名字 = 输出文件名去掉 .png)
//
//   产物:scripts/shots/png/*.png(2 倍像素,窗口 1440×900 逻辑像素)。这是原图,不发布;
//   截完跑 `npm run images` 转成站点用的 WebP。
//
// ── 外观 ────────────────────────────────────────────────────────────────────
//
//   站点截图统一用「倒影」外观的深色(见 LOOK);皮肤展示区的 skin-* 六张是例外,每套皮浅、深各一张。
//
// ── 在 Mac 上截(公开截图以这个为准)────────────────────────────────────────
//
//   Linux 上截的是网页内容(page.screenshot),没有毛玻璃、红黄绿灯和窗口圆角,标题栏颜色也和 mac 上
//   不一样。mac 上改用 screencapture 截系统级的真实窗口(见 captureWindow),助理面板也不用叠图。
//   源码树要用 darwin 的 node_modules 重新构建一份:把 .research/os(不含 node_modules/out)拷到 mac 上,
//   node_modules 软链到 mac 上一份装好依赖的 Selena 仓库,按上面 0) 的步骤构建;皮肤插件也拷一份过去
//   (SELENA_REPO 指向一个含 plugins/<组>/<插件>/ 的目录即可)。然后:
//   SHOTS_OS=<mac 上的源码树> SHOTS_OUT=<产物目录> SELENA_REPO=<插件目录> node scripts/shots/take-shots.mjs
//   - 窗口要真的上屏、抢前台(截的时候别动那台机器;拿不到焦点时红黄绿灯是灰的,脚本会提示)。
//   - 跑脚本的那个进程要有「屏幕录制」权限,没有的话截出来只有桌面。
//   - 笔记本屏放不下 1500 高的 chat 长图,会按屏幕可用高度收窄。
//   - 深色图把窗口的系统外观也设成深色(毛玻璃跟系统外观走,不跟应用主题)。
//
// ── 安全 ────────────────────────────────────────────────────────────────────
//
// 应用一律经 `e2e/harness.mjs` 的 `launchApp` 起:临时 --user-data-dir、HOME/SELENA_HOME 指进
// 临时 profile、摘掉 CLAUDE_CODE_* / ELECTRON_RENDERER_URL,模型指向死地址(零真实调用)。
// 本脚本不直接起 SDK / CLI / Electron。Linux 上自己先套一层 xvfb-run(屏幕开到 3200×3200,
// 装得下 2 倍像素的 1440×900 窗口);harness 见到 DISPLAY 就不再重复套。
//
// ── 截完必须肉眼过一遍 ──────────────────────────────────────────────────────
//
// - 皮肤图:除内置的 Selena 外,其余是外观插件,源码树里没有,从 SELENA_REPO(默认 ../selena)的
//   plugins/*/ 下找。按风格包里的显示名(清单 skins[].name)找到插件,拷一份进临时
//   profile,经 plugins.json 的 devPaths 装上,见 SKIN_SHOTS / findSkinPlugin()。插件 id 不写进本仓库
//   (scan 词表里有),公开文件名用 SKIN_SHOTS 里的中性名。皮肤图统一是「开发」布局 + 弹出助理。
// - 助理面板是独立 view,叠图合成;毛玻璃在叠图里换成等效不透明底(见 saveWithButler)。
// - 预览面板(WebContentsView 里的网页)没有截。

import { spawnSync } from 'child_process'
import { basename, dirname, join, resolve } from 'path'
import { fileURLToPath } from 'url'

const HERE = dirname(fileURLToPath(import.meta.url))
const HP = join(HERE, '..', '..')
// 外观插件(除 selena 外的皮)从这个目录的 plugins/<组>/<插件>/ 下找
const SELENA_REPO = resolve(HP, process.env.SELENA_REPO ?? '../selena')
// SHOTS_OS / SHOTS_OUT:在 Mac 上截时源码树和产物放在别处(见文件头「在 Mac 上截」)
const OS = resolve(HP, process.env.SHOTS_OS ?? join('.research', 'os'))
const OUT = resolve(HP, process.env.SHOTS_OUT ?? join('scripts', 'shots', 'png'))
// macOS:截的是**系统级的真实窗口**(screencapture -l),毛玻璃、红黄绿灯、圆角、助理面板都是原样的。
// 这要求窗口真的上屏 —— harness 在 mac 上默认走后台(不上屏),这里改成前台。
const MAC = process.platform === 'darwin'
if (MAC) process.env.SELENA_E2E_FOREGROUND = '1'

if (process.platform === 'linux' && !process.env.DISPLAY) {
  const r = spawnSync('xvfb-run', ['-a', '-s', '-screen 0 3200x3200x24', process.execPath, ...process.execArgv, ...process.argv.slice(1)], {
    stdio: 'inherit',
    env: { ...process.env, SELENA_E2E_XVFB: '1' }
  })
  if (r.error) {
    console.error('起不了 xvfb-run:', r.error.message)
    process.exit(1)
  }
  process.exit(r.status ?? 1)
}

// harness 拿 process.cwd() 当 app 根、拿相对路径查 out/ 的 stamp —— 必须站在源码树里。
process.chdir(OS)
// 本机这层 agent 环境的变量,应用用不着,别带进去。
for (const k of Object.keys(process.env)) if (k.startsWith('SELENA_NODE_')) delete process.env[k]
// 终端提示符:不许出现 user@host。HOME 会被指进 profile,真正起作用的是 world() 写进去的启动文件;
// 这里的 PS1 只是兜底(登录 shell 会被 /etc/profile 覆盖掉)。
process.env.PS1 = '$ '

const H = await import(join(OS, 'e2e', 'harness.mjs'))
const S = await import(join(OS, 'e2e', 'seeds.mjs'))
const { trackTemp } = await import(join(OS, 'e2e', 'cleanup.mjs'))
const W = await import(join(HERE, 'world.mjs'))
const { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, statSync, existsSync, cpSync, realpathSync } = await import('fs')
const { tmpdir, userInfo, hostname } = await import('os')

const ONLY = (process.env.SHOTS ?? '').split(',').map((s) => s.trim()).filter(Boolean)
const want = (name) => ONLY.length === 0 || ONLY.includes(name)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
mkdirSync(OUT, { recursive: true })

const W_ = 1440
const H_ = 900
const TAB = 'tab-coupon'
const PID = 'pAcme'

/**
 * 一个新世界:profile(launchApp 复用它)+ profile 里的 acme-shop 仓库 + 种子。
 * profile 名必须是 `selena-e2e-*`:harness 的收尾清理按这个名字认临时目录。
 */
function world({ skinId = 'selena', theme = 'light', withLog = true, butlerOver = {}, skinSrc = null, iconTheme = '', seedOver = {} } = {}) {
  // realpath:mac 的 tmpdir 是 /var/folders/…,而 /var 是指向 /private/var 的软链 —— git 报的仓库根是
  // 真实路径,和项目目录对不上,Git 面板就会多出一条「仓库根不是项目目录」并把两条临时路径印出来。
  const profile = trackTemp(mkdtempSync(join(realpathSync(tmpdir()), 'selena-e2e-')))
  const skinPlug = skinSrc ? installSkinPlugin(profile, skinSrc) : null
  const repo = W.makeRepo(join(profile, 'code', 'acme-shop'))
  // 终端提示符钉成中性的 `$ `。应用起的是**登录** shell(`$SHELL -l`),bash 读的是
  // /etc/profile(Debian 系会再 source /etc/bash.bashrc,里面的 PS1 带 user@host)→ ~/.bash_profile,
  // 不读 ~/.bashrc —— 只写 .bashrc 的话截出来就是真实的「用户名@主机名」。所以每个启动文件都写一遍。
  // GIT_PAGER=cat:mac 上 git log 会进 less,画面停在 (END)、敲的命令被顶出去(Linux 那台没装 less 所以没事)。
  const NOPAGER = 'export GIT_PAGER=cat PAGER=cat\n'
  const PS1 = "export PS1='$ '\nunset PROMPT_COMMAND\n" + NOPAGER
  for (const f of ['.bash_profile', '.bash_login', '.profile', '.bashrc']) writeFileSync(join(profile, f), PS1)
  for (const f of ['.zprofile', '.zshrc']) writeFileSync(join(profile, f), "PROMPT='$ '\nRPROMPT=''\n" + NOPAGER)
  const seed = {
    ...S.defaultSeed({ 'butler.json': S.butler({ attention: { autoOpen: false, meetingLeadMin: 0, taskLeadMin: 0 }, ...butlerOver }) }),
    // 走「网关」账号(死地址):订阅账号在隔离 HOME 下没登录态,会横一条「去登录」的红条。
    'model-config.json': S.modelConfig({ accountId: 'gateway' }),
    // 网关账号的「问候」槽位留空:助理抽屉顶上那句问候会走应用自带的兜底(「下午好」之类)。
    // 不这么做的话,问候要去连死网关,CLI 回的「Not logged in · Please run /login」会被当成问候原样显示。
    'accounts.json': (() => {
      const a = S.gatewayAccounts()
      for (const acc of a.accounts) if (acc.kind === 'gateway') delete acc.models.greeting
      return a
    })(),
    'tasks.json': W.tasksSeed(),
    // 外观插件走「本地开发目录」装:不用打包,清单和 CSS 原样读。
    // ⚠️ devPaths 里的插件默认是**停用**的(皮肤列表里标「插件「…」已停用」、界面回落成 Selena 皮),得在 enabled 里点名开。
    ...(skinPlug ? { 'plugins.json': { enabled: { [skinPlug.id]: true }, devPaths: [skinPlug.dir] } } : {}),
    'projects.json': {
      projects: [
        { id: 'general', name: '日常工作台', kind: 'general', dir: join(profile, 'Selena') },
        { id: PID, name: 'acme-shop', kind: 'opened', dir: repo }
      ],
      currentProjectId: PID
    },
    'selena-state.json': {
      version: 1,
      skinId,
      iconTheme,
      theme,
      tabs: [
        {
          id: TAB,
          title: '购物车优惠码',
          model: '',
          effort: 'medium',
          mode: 'default',
          projectId: PID,
          sessionId: null,
          log: withLog ? W.chatLog(repo) : []
        }
      ],
      activeTabId: TAB
    },
    ...seedOver
  }
  mkdirSync(join(profile, 'Selena'), { recursive: true })
  return { profile, repo, seed }
}

/**
 * 皮肤图清单。`shot` = 公开文件名(浅色 skin-<shot>、深色 skin-<shot>-dark,和 SkinStrip.vue 的 id 对应);
 * `name` = 风格包里的显示名,运行时拿它去 SELENA_REPO 的插件清单里找真正的插件和皮 id。null = 内置皮。
 */
const SKIN_SHOTS = [
  { shot: 'selena', name: null },
  { shot: 'mirror', name: '倒影' },
  { shot: 'journal', name: '手账' }
]

/** 在 SELENA_REPO 的 plugins/<组>/<插件>/ 里找声明了显示名为 `name` 的皮的外观插件。 */
function findSkinPlugin(name) {
  const root = join(SELENA_REPO, 'plugins')
  if (!existsSync(root)) throw new Error(`找不到 ${root}(用 SELENA_REPO 指定插件所在的仓库)`)
  for (const group of readdirSync(root)) {
    const gdir = join(root, group)
    if (!statSync(gdir).isDirectory()) continue
    for (const plug of readdirSync(gdir)) {
      const mfPath = join(gdir, plug, 'selena-plugin.json')
      if (!existsSync(mfPath)) continue
      const skin = (JSON.parse(readFileSync(mfPath, 'utf8')).skins ?? []).find((x) => x.name === name)
      if (skin) return { src: join(gdir, plug), skinId: skin.id }
    }
  }
  throw new Error(`${root}/*/* 里没有显示名为「${name}」的皮`)
}

/**
 * 把外观插件 `src` 拷进 profile,返回 `{ dir: 拷贝目录, id: 插件 id }`(给 plugins.json 的 devPaths / enabled)。
 * 拷而不是直接指过去:devPaths 下的目录会被监听、改了自动重载。
 * 只拷运行时要的:清单 + 各皮的 CSS 所在目录(构建产物,图已内联)。src/ 里的原图和 README 不进 profile。
 */
function installSkinPlugin(profile, src) {
  const dst = join(profile, 'skin-plugins', basename(src))
  mkdirSync(dst, { recursive: true })
  const mf = JSON.parse(readFileSync(join(src, 'selena-plugin.json'), 'utf8'))
  for (const s of mf.skins ?? []) {
    const cssDir = dirname(s.css)
    cpSync(join(src, cssDir), join(dst, cssDir), { recursive: true })
  }
  writeFileSync(join(dst, 'selena-plugin.json'), JSON.stringify(mf, null, 2))
  return { dir: dst, id: mf.id }
}

/** 插件皮真的生效了没有。清单 engines 钉的版本和源码树对不上时插件静默加载不上、回落成 selena 皮 —— 截出来照样好看,但是错的。 */
async function assertSkin(page, skinId) {
  try {
    await page.waitForFunction((id) => document.documentElement.dataset.skin === id, skinId, { timeout: 10_000 })
  } catch {
    const now = await page.evaluate(() => document.documentElement.dataset.skin)
    throw new Error(`皮没生效:要 ${skinId},实际 data-skin=${now}(看插件清单 engines.selena 和源码树的 PLUGIN_API_VERSION 对不对得上)`)
  }
}

/** 「开发」布局预设(会话 + 代码,留着工具条;shared/layouts.ts)。走 ⌥M w d 那条通道,和用户按键同一条路。 */
async function applyDevLayout(app, page) {
  await app.evaluate(({ BrowserWindow }) => {
    BrowserWindow.getAllWindows()[0].webContents.send('shortcut:layout-preset', 'layout-dev')
  })
  // 标题栏那颗布局按钮的可访问名是「布局:<当前预设>」(App.tsx LayoutPicker),拿它确认真的切过去了
  try {
    await page.waitForSelector('.layoutpick__btn[aria-label="布局:开发"]', { timeout: 5_000 })
  } catch {
    const now = await page.evaluate(() => document.querySelector('.layoutpick__btn')?.getAttribute('aria-label'))
    throw new Error(`布局预设没切到「开发」:标题栏布局按钮是「${now}」`)
  }
  await sleep(600)
}

let lastRepo = null
const L_repo = () => lastRepo
let curApp = null // save() 在 mac 上要拿它找窗口号
async function launch(opts = {}) {
  const { size = [W_, H_] } = opts
  const w = world(opts)
  lastRepo = w.repo
  // mac 上不强制 2 倍:Retina 屏本来就是 2 倍,截的是系统窗口,强设反而和屏幕对不上
  const L = await H.launchApp({ seed: w.seed, profile: w.profile, dpr: MAC ? undefined : 2, noThrottle: true, macKeys: true })
  const { app, page } = L
  curApp = app
  // 深色图:mac 的毛玻璃跟的是窗口的系统外观,不跟应用主题 —— 系统是浅色时,深色主题的半透明色叠在浅色毛玻璃上,
  // 标题栏发灰、标签字看不清(真机上「系统浅色 + 应用深色」就是这样)。截深色图按「系统也是深色」来截。
  if (MAC && opts.theme === 'dark') await app.evaluate(({ nativeTheme }) => { nativeTheme.themeSource = 'dark' })
  const got = await app.evaluate(({ BrowserWindow, screen }, [w, h]) => {
    const win = BrowserWindow.getAllWindows()[0]
    if (win.isMaximized()) win.unmaximize()
    // mac 上窗口不能比屏幕可用区高(菜单栏以下):长图(chat 的 1500)在笔记本屏上会被系统截短,这里先自己收到放得下
    const wa = screen.getPrimaryDisplay().workAreaSize
    if (process.platform === 'darwin') h = Math.min(h, wa.height - 8)
    win.setContentSize(w, h)
    win.center()
    return win.getContentSize()
  }, size)
  if (got[1] !== size[1]) console.log(`  (窗口高度按屏幕收到 ${got[0]}×${got[1]})`)
  await H.api(
    page,
    (pid) => {
      localStorage.setItem('selena.openProjects', JSON.stringify([pid]))
      localStorage.setItem('selena.editorFontSize', '12')
      localStorage.setItem('selena.editorTreeW', '190')
    },
    PID
  )
  await page.reload()
  await page.waitForSelector('.titlebar__butler-btn', { timeout: 15_000 })
  await H.armPageSink(page)
  await sleep(800)
  return { ...L, ...w }
}

/** 把会话区滚到第 `n` 个条目(`.chat__body` 的直接条目,0 起)的顶上,再往上留 `pad` 像素。 */
async function scrollChatTo(page, pick, pad = 12) {
  await page.evaluate(
    ([pick, pad]) => {
      const body = document.querySelector('.chat__body')
      const items = [...body.querySelectorAll('.chat__row, .msg')].filter((el) => !el.parentElement.closest('.chat__row, .msg'))
      const el = items.find((e) => e.textContent.includes(pick))
      if (!el) throw new Error('会话里找不到:' + pick)
      body.scrollTop = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - pad
    },
    [pick, pad]
  )
  await sleep(600)
}

/** 页面文字里出现真实用户名/主机名就拒绝落盘(终端走 canvas 时查不到,那张还得靠肉眼)。 */
async function assertNoRealIdentity(page, name) {
  const text = await page.evaluate(() => document.body.innerText)
  for (const bad of [userInfo().username, hostname()].filter((x) => x && x.length >= 3)) {
    if (text.includes(bad)) throw new Error(`${name}: 画面文字里出现了真实的「${bad}」,不保存`)
  }
}

/**
 * macOS:用 screencapture 截整扇窗口(-l 窗口号,-o 不带投影,-x 不出快门声)。窗口号 = CGWindowID,
 * Electron 的 getMediaSourceId() 是 `window:<CGWindowID>:0`。截之前把窗口提到最前、设成 key window,
 * 红黄绿灯才是彩色的。没给「屏幕录制」权限时 screencapture 照样成功,但截到的只有桌面没有窗口内容 ——
 * 所以落盘后量一下尺寸,并且截完一定要肉眼看。
 */
async function captureWindow(app, path) {
  const [src, pid] = await app.evaluate(({ BrowserWindow, app: a }) => {
    const win = BrowserWindow.getAllWindows()[0]
    win.show()
    win.moveTop()
    win.focus()
    a.focus({ steal: true })
    return [win.getMediaSourceId(), process.pid]
  })
  // 新版 macOS 不让后台进程自己抢前台(app.focus 的 steal 实测无效,灯是灰的),由 System Events 按进程号提到最前。
  // 用户这时候在用机器的话前台随时会被抢回去 —— 截之前确认窗口真的是 key window,不是就再提一次。
  let focused = false
  for (let i = 0; i < 6 && !focused; i++) {
    const act = spawnSync('osascript', ['-e', `tell application "System Events" to set frontmost of (first process whose unix id is ${pid}) to true`], { encoding: 'utf8' })
    if (act.status !== 0) console.warn(`  (提不到前台:${act.stderr.trim()})`)
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].focus())
    await sleep(700)
    focused = await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].isFocused())
  }
  if (!focused) console.warn('  ⚠ 窗口一直拿不到焦点,这张的红黄绿灯会是灰的')
  const wid = src.split(':')[1]
  const r = spawnSync('screencapture', ['-x', '-o', '-l', wid, path], { encoding: 'utf8' })
  if (r.status !== 0) throw new Error(`screencapture 失败(${r.status}):${r.stderr || r.error?.message}`)
  const { PNG } = await loadPng()
  const img = PNG.sync.read(readFileSync(path))
  return [img.width, img.height]
}

async function loadPng() {
  const m = await import(join(OS, 'node_modules', 'pngjs', 'lib', 'png.js'))
  return m.default ?? m
}

async function save(page, name, opts = {}) {
  await assertNoRealIdentity(page, name)
  // 鼠标挪到标题栏正中(空白拖拽区),免得 hover 出来的按钮/提示混进图里。
  const w = await page.evaluate(() => innerWidth)
  await page.mouse.move(Math.round(w / 2), 4)
  await H.settleAnimations(page)
  await sleep(300)
  const path = join(OUT, `${name}.png`)
  if (MAC) {
    const [pw, ph] = await captureWindow(curApp, path)
    console.log(`✓ ${name}.png  (真实窗口 ${pw}×${ph})`)
    return
  }
  await page.screenshot({ path, ...opts })
  const size = await page.evaluate(() => [innerWidth, innerHeight, devicePixelRatio])
  console.log(`✓ ${name}.png  (${size[0]}×${size[1]} @${size[2]}x)`)
}

/** 右面板切到代码编辑器,并依次点开 `rels`(相对仓库根)里的文件。 */
async function openEditor(page, rels = []) {
  if (!(await H.panelOpen(page, 'right'))) await H.clickPanelToggle(page, '展开预览')
  await page.locator('.tab--code').first().click()
  const ED = `.editor[data-project="${PID}"]`
  await page.waitForSelector(`${ED} .ftree__row`, { timeout: 20_000 })
  for (const rel of rels) {
    const parts = rel.split('/')
    for (let i = 1; i < parts.length; i++) {
      const dirRel = parts.slice(0, i).join('/')
      const row = page.locator(`${ED} .ftree__row[data-rel="${dirRel}"]`)
      // 目录没展开才点(再点一下会收起)
      const kids = await page.locator(`${ED} .ftree__row[data-rel^="${dirRel}/"]`).count()
      if (!kids) await row.click()
      await page.waitForSelector(`${ED} .ftree__row[data-rel^="${dirRel}/"]`, { timeout: 5_000 })
    }
    await page.locator(`${ED} .ftree__row[data-rel="${rel}"]`).click()
    await sleep(600)
  }
  await page.waitForSelector(`${ED} .monaco-editor .view-lines`, { timeout: 20_000 }).catch(() => {})
  await sleep(1200)
  return ED
}

// ── 场景 ────────────────────────────────────────────────────────────────────

/**
 * 皮肤图:「开发」布局预设(会话 + 编辑器 + 工具条)+ 弹出助理。
 */
async function skinScene(name, opts) {
  const L = await launch(opts)
  const { app, page } = L
  try {
    await assertSkin(page, opts.skinId)
    await page.waitForSelector('.chat__body .msg--user', { timeout: 15_000 })
    await applyDevLayout(app, page)
    await openEditor(page, ['src/cart.ts'])
    await scrollChatTo(page, 'money.ts+', 60)
    await H.openDrawer(app, page)
    const bp = await H.butlerPage(app)
    await assertSkin(bp, opts.skinId)
    await sleep(1500)
    await saveWithButler(L, name)
  } finally {
    await L.app.close()
  }
}

/** 站点截图的统一外观。皮是外观插件,找插件的规则和皮肤图一样。 */
const LOOK = '倒影'
async function launchLook(opts) {
  const { src, skinId } = findSkinPlugin(LOOK)
  const L = await launch({ theme: 'dark', iconTheme: 'material', skinId, skinSrc: src, ...opts })
  try {
    await assertSkin(L.page, skinId)
  } catch (e) {
    await L.app.close().catch(() => {})
    throw e
  }
  return L
}

/** 一个场景:起应用 → fn → 关。场景之间互不干扰(每次都是新 profile、新仓库)。 */
async function scene(name, opts, fn) {
  if (!want(name)) return
  let L
  try {
    L = await launchLook(opts)
    await fn(L)
  } catch (e) {
    failed.push(`${name}: ${e.message.split('\n')[0]}`)
    console.error(`✗ ${name}:`, e)
  } finally {
    await L?.app.close().catch(() => {})
  }
}
const failed = []

/**
 * 助理面板是独立的 WebContentsView,不在主窗口的 page.screenshot() 里。
 * 做法:主窗口截一张、助理 view 透明底截一张,按它在窗口里的位置叠上去(pngjs,源码树 node_modules 里有)。
 */
/** 抽屉有吊挂/弹出动效:等它彻底停下再截(settleAnimations 之后再看一眼还有没有在跑的)。 */
async function waitDrawerStill(bp) {
  for (let i = 0; i < 20; i++) {
    const running = await bp.evaluate(() => document.getAnimations().filter((x) => x.playState === 'running' && x.effect?.getComputedTiming().iterations !== Infinity).length)
    if (!running) break
    await sleep(250)
  }
  await sleep(1500)
}

async function saveWithButler(L, name) {
  const { app, page } = L
  const bp = await H.butlerPage(app)
  if (MAC) {
    // 系统级截图里助理 view 本来就在窗口里,毛玻璃也是真的 —— 不用换底色、不用叠图
    await H.settleAnimations(page)
    await H.settleAnimations(bp)
    await waitDrawerStill(bp)
    await assertNoRealIdentity(page, name)
    await assertNoRealIdentity(bp, name)
    await page.mouse.move(Math.round((await page.evaluate(() => innerWidth)) / 2), 4)
    const [pw, ph] = await captureWindow(app, join(OUT, `${name}.png`))
    console.log(`✓ ${name}.png  (真实窗口 ${pw}×${ph},含助理面板)`)
    return
  }
  // 助理面板是毛玻璃(半透明底 + backdrop-filter)。它和主窗口是两个 view、分开截的,
  // 叠图时没有"背后模糊"这一步,背后的内容会清清楚楚透出来 —— 所以截图时把玻璃底换成
  // 它在当前主题背景上的等效不透明色(深色窗口背后是深的,浅色窗口背后是白的)。
  await bp.evaluate(() => {
    const d = document.querySelector('.butler-drawer')
    if (!d) return
    const m = getComputedStyle(d).getPropertyValue('--butler-glass').match(/rgba?\(([^)]+)\)/)
    if (!m) return
    const [r, g, b, a = 1] = m[1].split(',').map((x) => parseFloat(x))
    const behind = document.documentElement.dataset.theme === 'dark' ? 27 : 255
    const mix = (c) => Math.round(c * a + behind * (1 - a))
    d.style.setProperty('--butler-glass', `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`)
  })
  await H.settleAnimations(page)
  await H.settleAnimations(bp)
  await waitDrawerStill(bp)
  const dpr = await page.evaluate(() => devicePixelRatio)
  const views = await app.evaluate(({ BrowserWindow }) => {
    const win = BrowserWindow.getAllWindows()[0]
    return win.contentView.children
      .filter((v) => v.webContents && v.getVisible?.() !== false)
      .map((v) => ({ url: v.webContents.getURL(), b: v.getBounds() }))
  })
  const bpUrl = bp.url()
  const view = views.find((v) => v.url === bpUrl)
  if (!view) throw new Error(`找不到助理 view 的位置:${JSON.stringify(views)}`)
  const { PNG } = await loadPng()
  const base = PNG.sync.read(await page.screenshot())
  const over = PNG.sync.read(await bp.screenshot({ omitBackground: true }))
  const ox = Math.round(view.b.x * dpr)
  const oy = Math.round(view.b.y * dpr)
  for (let y = 0; y < over.height; y++) {
    const ty = y + oy
    if (ty < 0 || ty >= base.height) continue
    for (let x = 0; x < over.width; x++) {
      const tx = x + ox
      if (tx < 0 || tx >= base.width) continue
      const si = (y * over.width + x) * 4
      const di = (ty * base.width + tx) * 4
      const a = over.data[si + 3] / 255
      if (a === 0) continue
      for (let c = 0; c < 3; c++) base.data[di + c] = Math.round(over.data[si + c] * a + base.data[di + c] * (1 - a))
      base.data[di + 3] = 255
    }
  }
  writeFileSync(join(OUT, `${name}.png`), PNG.sync.write(base))
  console.log(`✓ ${name}.png  (主窗口 + 助理 view @ ${view.b.x},${view.b.y} ${view.b.width}×${view.b.height})`)
}

// ── 场景 ────────────────────────────────────────────────────────────────────

// 主界面:左边会话滚到「改文件 + 跑测试」那一段,右边编辑器开着 cart.ts。首屏大图和分享图都用它。
await scene('main', {}, async ({ page }) => {
  await page.waitForSelector('.chat__body .msg--user', { timeout: 15_000 })
  await openEditor(page, ['src/cart.ts'])
  await scrollChatTo(page, 'money.ts+', 60)
  await save(page, 'main')
})

const COMPACT = [1200, 750]

// 会话时间线特写:不开右面板,窗口拉高,从步骤清单一直看到 mermaid。
await scene('chat', { size: [1180, 1500] }, async ({ page }) => {
  await page.waitForSelector('.chat__body .msg--user', { timeout: 15_000 })
  await scrollChatTo(page, '给购物车加个优惠码', 8)
  await save(page, 'chat')
})

// 权限确认卡:主进程合成一条 agent:permission-request(harness.pushPermission,零 token)。
await scene('permission', {}, async ({ app, page }) => {
  await page.waitForSelector('.chat__body .msg--user', { timeout: 15_000 })
  await H.pushAgentEvent(app, { kind: 'busy', runId: TAB, busy: true })
  await H.pushPermission(app, {
    runId: TAB,
    requestId: 'shot-perm-1',
    tool: 'Edit',
    title: '修改文件',
    summary: 'AI 想修改文件「src/components/CartSummary.tsx」。',
    danger: 'normal',
    // 用相对路径:绝对路径会把临时 profile 目录(/tmp/selena-e2e-xxx)露在卡片上。
    technical: 'src/components/CartSummary.tsx',
    allowAlways: true,
    change: {
      filePath: 'src/components/CartSummary.tsx',
      hunks: [
        {
          oldText: '      <div className="row total">',
          newText:
            '      <CouponInput onApply={setCoupon} error={couponError} />\n      <div className="row total">'
        }
      ]
    }
  })
  await page.waitForSelector('.perm-inline .perm-card', { timeout: 6_000 })
  await page.evaluate(() => {
    const b = document.querySelector('.chat__body')
    b.scrollTop = b.scrollHeight
  })
  await sleep(600)
  await save(page, 'permission')
})

// 代码编辑器 + 文件树:右面板铺满。
await scene('editor', {}, async ({ page }) => {
  await openEditor(page, ['src/components/CartSummary.tsx', 'src/cart.ts'])
  // 右侧面板标签条上那颗「铺满右侧面板」按钮:编辑器占满主区域。
  await page.locator('[title^="铺满右侧面板"]').first().click()
  await sleep(1000)
  await save(page, 'editor')
})

// 助理面板展开。种一条此刻到点的规矩,让「需要你关注」里有一件「交给她盯着」的事。
await scene('butler', { size: [1200, 820], butlerOver: { rules: W.rulesDueNow() } }, async (L) => {
  const { app, page } = L
  await page.waitForSelector('.chat__body .msg--user', { timeout: 15_000 })
  // 背景:会话滚回开头(提问 + 步骤清单),干净些。
  await scrollChatTo(page, '给购物车加个优惠码', 8)
  await page.evaluate(() => window.api.butler.runRules())
  await H.openDrawer(app, page)
  await sleep(1500)
  await saveWithButler(L, 'butler')
})

// 设置 → 助理:交给她盯着的规矩清单。
await scene('rules', { size: [1200, 750], butlerOver: W.rulesList() }, async ({ page }) => {
  await H.openSettings(page, '助理')
  const list = page.locator('.butler__rules')
  await list.waitFor({ timeout: 10_000 })
  await list.evaluate((el) => el.scrollIntoView({ block: 'center' }))
  await sleep(800)
  await save(page, 'rules')
})

// 待办:清单和周看板。种子带估时 / 项目 / 优先级 / 跨天 / 「等别人」,渲染层的「现在」钉在一个普通的周二上午。
// 窗口比主界面图小一圈(1200×750,宽高比一样):首页把图缩得更小,字才看得清。
const BOARD = { size: COMPACT, seedOver: { 'tasks.json': W.boardTasksSeed(), 'task-sched.json': W.schedSeed() } }
async function openTasks(page) {
  await page.clock.setFixedTime(W.BOARD_NOW)
  await H.closeTasksStage(page)
  await page.locator('.titlebar__tasks').click()
  await page.waitForSelector('.tasks-stage:not(.is-hidden):not(.is-leaving) .tv-head', { timeout: 10_000 })
  await sleep(800)
}
await scene('tasks', BOARD, async ({ page }) => {
  await openTasks(page)
  // 时间栏底部那句「这一天采样器没有记录」是隔离环境才有的,窗口底边又正好切在它中间,不拍进去
  await page.addStyleTag({ content: '.tc-note { visibility: hidden }' })
  await save(page, 'tasks')
})
await scene('board', BOARD, async ({ page }) => {
  await openTasks(page)
  await page.evaluate(() => document.querySelector('.tv-card')?.focus())
  await page.keyboard.press('Shift+V')
  await page.waitForSelector('.tp-board-wrap .tp-day', { timeout: 10_000 })
  await page.getByRole('button', { name: '已完成' }).click() // 周一、周二做完的也摆出来
  await sleep(1000)
  await save(page, 'board')
})

// ── 键盘 ──
// 前缀键在主进程的 before-input-event 上,page.keyboard(CDP)那条路到不了它,只能走 sendInputEvent。
async function press(app, keyCode, code, modifiers = []) {
  for (const type of ['keyDown', 'keyUp'])
    await app.evaluate(({ BrowserWindow }, e) => BrowserWindow.getAllWindows()[0].webContents.sendInputEvent(e), { type, keyCode, code, modifiers })
  await sleep(60)
}
const leader = (app) => press(app, 'm', 'KeyM', ['alt'])

// Git 面板(magit):⌥M g s 开状态页,把两个文件的 diff 都展开。
await scene('git', { size: COMPACT }, async ({ app, page }) => {
  await openEditor(page)
  await leader(app)
  await press(app, 'g', 'KeyG')
  await press(app, 's', 'KeyS')
  await page.waitForSelector('.magit .mg-pane', { timeout: 20_000 })
  await page.getByText('money.ts').last().waitFor({ timeout: 20_000 })
  await sleep(800)
  // 从下往上展开:先开下面的,上面那行的位置就不会被挤走。
  for (const f of ['money.ts', 'cart.ts']) {
    await page.locator('.magit .h-file', { hasText: f }).first().click()
    await page.keyboard.press('Tab')
    await sleep(900)
  }
  await save(page, 'git')
})

// 按下前缀键、停一下:键位提示从底下出来。
await scene('whichkey', { size: COMPACT }, async ({ app, page }) => {
  await openEditor(page, ['src/components/CartSummary.tsx'])
  await scrollChatTo(page, '给购物车加个优惠码', 8)
  await leader(app)
  await page.waitForSelector('.whichkey__cols .whichkey__row', { timeout: 5_000 })
  await sleep(500)
  await save(page, 'whichkey')
})

// ⌥M b b:一个框里找标签、文件、历史对话。
await scene('helm', { size: COMPACT }, async ({ app, page }) => {
  await openEditor(page, ['src/components/CartSummary.tsx', 'src/coupons.ts'])
  await scrollChatTo(page, '给购物车加个优惠码', 8)
  await leader(app)
  await press(app, 'b', 'KeyB')
  await press(app, 'b', 'KeyB')
  await page.waitForSelector('.helm .helm__list', { timeout: 5_000 })
  await sleep(1200)
  await save(page, 'helm')
})

// ⌥M /:在项目里按内容搜。
await scene('helm-ag', { size: COMPACT }, async ({ app, page }) => {
  await openEditor(page, ['src/components/CartSummary.tsx', 'src/coupons.ts'])
  await scrollChatTo(page, '给购物车加个优惠码', 8)
  await leader(app)
  await press(app, '/', 'Slash')
  await page.waitForSelector('.helm .helm__input', { timeout: 5_000 })
  await page.keyboard.type('coupon')
  await sleep(1500)
  await save(page, 'helm-ag')
})

// 设置 → 插件管理:官方插件源里现有的插件(会真的去读 https://selena.run/registry/v1/index.json)。
await scene('plugins', { size: COMPACT, seedOver: { 'plugin-market.json': { sources: [{ url: 'https://selena.run/registry/v1/index.json', enabled: true }] } } }, async ({ page }) => {
  await H.openSettings(page, '插件管理')
  await page.getByText('Kindle 看板').first().waitFor({ timeout: 20_000 })
  await sleep(1000)
  await save(page, 'plugins')
})

// 每套皮肤浅、深各一张(开发布局 + 弹出助理)。
for (const { shot, name: skinName } of SKIN_SHOTS) {
  for (const theme of ['light', 'dark']) {
    const name = theme === 'dark' ? `skin-${shot}-dark` : `skin-${shot}`
    if (!want(name)) continue
    try {
      const opts = skinName ? findSkinPlugin(skinName) : { skinId: 'selena' }
      if (opts.src) opts.skinSrc = opts.src
      await skinScene(name, { ...opts, theme })
    } catch (e) {
      failed.push(`${name}: ${e.message.split('\n')[0]}`)
    }
  }
}

if (failed.length) {
  console.log('\n没截成的:\n  ' + failed.join('\n  '))
  process.exitCode = 1
}
