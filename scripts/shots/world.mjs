// 截图用的虚构世界:一个叫 acme-shop 的示例 Web 项目(真 git 仓库)+ 一段对话 + 几条待办。
//
// 全部内容都是编的。不许出现真实人名 / 公司名 / 内网域名 / IP / 用户名 —— 提交作者用
// 虚构的 "Mia Park <mia@acme.example>",域名一律 *.example。
//
// 仓库建在 profile 里面(`<profile>/code/acme-shop`):launchApp 会把 HOME 指进 profile,
// 于是界面上的路径显示成 `~/code/acme-shop`,而不是一长串 /tmp/selena-e2e-xxxx。

import { execFileSync } from 'child_process'
import { mkdirSync, writeFileSync } from 'fs'
import { join } from 'path'

const AUTHOR = { name: 'Mia Park', email: 'mia@acme.example' }

// ── 仓库文件 ────────────────────────────────────────────────────────────────

const PKG = `{
  "name": "acme-shop",
  "version": "0.4.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "test": "vitest run"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "typescript": "^5.6.0",
    "vite": "^6.0.0",
    "vitest": "^2.1.0"
  }
}
`

const README = `# acme-shop

一个小而完整的示例网店:商品列表、购物车、下单。

## 本地运行

\`\`\`bash
npm install
npm run dev
\`\`\`

## 目录

| 目录 | 内容 |
| --- | --- |
| \`src/cart.ts\` | 购物车:加减商品、算总价 |
| \`src/api/\` | 订单接口 |
| \`src/components/\` | React 组件 |
`

const MONEY_V1 = `/** 金额一律用「分」存整数,只在展示时换成元。 */
export type Cents = number

export function formatPrice(cents: Cents): string {
  return '¥' + (cents / 100).toFixed(2)
}
`

const MONEY_V2 = `/** 金额一律用「分」存整数,只在展示时换成元。 */
export type Cents = number

export function formatPrice(cents: Cents): string {
  const sign = cents < 0 ? '-' : ''
  return sign + '¥' + (Math.abs(cents) / 100).toFixed(2)
}

/** 按百分比打折,结果四舍五入到分。 */
export function percentOff(cents: Cents, percent: number): Cents {
  return Math.round((cents * percent) / 100)
}
`

const CART_V1 = `import { type Cents, formatPrice } from './utils/money'

export interface CartItem {
  sku: string
  name: string
  price: Cents
  qty: number
}

export interface Cart {
  items: CartItem[]
}

export function addItem(cart: Cart, item: CartItem): Cart {
  const hit = cart.items.find((i) => i.sku === item.sku)
  if (hit) {
    return {
      items: cart.items.map((i) => (i.sku === item.sku ? { ...i, qty: i.qty + item.qty } : i))
    }
  }
  return { items: [...cart.items, item] }
}

export function removeItem(cart: Cart, sku: string): Cart {
  return { items: cart.items.filter((i) => i.sku !== sku) }
}

export function subtotal(cart: Cart): Cents {
  return cart.items.reduce((sum, i) => sum + i.price * i.qty, 0)
}

export function cartTotal(cart: Cart): Cents {
  return subtotal(cart)
}

export function describe(cart: Cart): string {
  return \`\${cart.items.length} 件商品,合计 \${formatPrice(cartTotal(cart))}\`
}
`

const CART_V2 = `import { type Cents, formatPrice } from './utils/money'
import { type Coupon, applyCoupon } from './coupons'

export interface CartItem {
  sku: string
  name: string
  price: Cents
  qty: number
}

export interface Cart {
  items: CartItem[]
  coupon?: Coupon
}

export function addItem(cart: Cart, item: CartItem): Cart {
  const hit = cart.items.find((i) => i.sku === item.sku)
  if (hit) {
    return {
      ...cart,
      items: cart.items.map((i) => (i.sku === item.sku ? { ...i, qty: i.qty + item.qty } : i))
    }
  }
  return { ...cart, items: [...cart.items, item] }
}

export function removeItem(cart: Cart, sku: string): Cart {
  return { ...cart, items: cart.items.filter((i) => i.sku !== sku) }
}

export function subtotal(cart: Cart): Cents {
  return cart.items.reduce((sum, i) => sum + i.price * i.qty, 0)
}

export function cartTotal(cart: Cart, now = new Date()): Cents {
  const base = subtotal(cart)
  if (!cart.coupon) return base
  return Math.max(0, base - applyCoupon(cart.coupon, base, now))
}

export function describe(cart: Cart): string {
  return \`\${cart.items.length} 件商品,合计 \${formatPrice(cartTotal(cart))}\`
}
`

const COUPONS = `import { type Cents, percentOff } from './utils/money'

/** 两种优惠码:百分比折扣,或满 X 减 Y。 */
export type Coupon =
  | { code: string; kind: 'percent'; percent: number; expiresAt: string }
  | { code: string; kind: 'threshold'; min: Cents; off: Cents; expiresAt: string }

export class CouponError extends Error {}

/** 这张券能抵多少钱。过期或不满足门槛就抛 CouponError。 */
export function applyCoupon(c: Coupon, subtotal: Cents, now = new Date()): Cents {
  if (new Date(c.expiresAt) < now) throw new CouponError(\`优惠码 \${c.code} 已过期\`)
  switch (c.kind) {
    case 'percent':
      return percentOff(subtotal, c.percent)
    case 'threshold':
      if (subtotal < c.min) throw new CouponError(\`未满 \${c.min / 100} 元,不能使用\`)
      return c.off
  }
}
`

const ORDERS = `import { type Cart, cartTotal } from '../cart'

export interface Order {
  id: string
  total: number
  createdAt: string
}

export async function createOrder(cart: Cart): Promise<Order> {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: cart.items, total: cartTotal(cart) })
  })
  if (!res.ok) throw new Error(\`下单失败:\${res.status}\`)
  return res.json()
}
`

const SUMMARY = `import { type Cart, cartTotal, subtotal } from '../cart'
import { formatPrice } from '../utils/money'

export function CartSummary({ cart }: { cart: Cart }) {
  const sub = subtotal(cart)
  const total = cartTotal(cart)
  return (
    <section className="cart-summary">
      <div className="row">
        <span>小计</span>
        <span>{formatPrice(sub)}</span>
      </div>
      {total < sub && (
        <div className="row discount">
          <span>优惠</span>
          <span>-{formatPrice(sub - total)}</span>
        </div>
      )}
      <div className="row total">
        <span>应付</span>
        <strong>{formatPrice(total)}</strong>
      </div>
    </section>
  )
}
`

const CART_TEST = `import { describe, expect, it } from 'vitest'
import { addItem, cartTotal, type Cart } from '../src/cart'

const empty: Cart = { items: [] }
const mug = { sku: 'MUG-01', name: '陶瓷马克杯', price: 4900, qty: 1 }

describe('cart', () => {
  it('同一个商品加两次,数量累加', () => {
    const c = addItem(addItem(empty, mug), mug)
    expect(c.items).toHaveLength(1)
    expect(c.items[0].qty).toBe(2)
  })

  it('总价按分计算', () => {
    expect(cartTotal(addItem(empty, mug))).toBe(4900)
  })
})
`

const STYLES = `.cart-summary {
  display: grid;
  gap: 8px;
  padding: 16px;
  border-radius: 12px;
  background: var(--surface);
}

.cart-summary .row {
  display: flex;
  justify-content: space-between;
}

.cart-summary .discount {
  color: var(--accent);
}

.cart-summary .total strong {
  font-size: 1.25rem;
}
`

const INDEX_HTML = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <title>Acme Shop</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`

const MAIN_TSX = `import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App />)
`

const APP_TSX = `import { useState } from 'react'
import { type Cart, addItem } from './cart'
import { CartSummary } from './components/CartSummary'

const PRODUCTS = [
  { sku: 'MUG-01', name: '陶瓷马克杯', price: 4900, qty: 1 },
  { sku: 'TEE-02', name: '纯棉 T 恤', price: 9900, qty: 1 },
  { sku: 'BAG-03', name: '帆布托特包', price: 6900, qty: 1 }
]

export function App() {
  const [cart, setCart] = useState<Cart>({ items: [] })
  return (
    <main>
      <h1>Acme Shop</h1>
      <ul>
        {PRODUCTS.map((p) => (
          <li key={p.sku}>
            {p.name}
            <button onClick={() => setCart((c) => addItem(c, p))}>加入购物车</button>
          </li>
        ))}
      </ul>
      <CartSummary cart={cart} />
    </main>
  )
}
`

/**
 * 建仓库。提交历史(从旧到新)、已暂存、未暂存、未跟踪各有一点,Git 面板四块都有内容。
 * 提交时间拨到过去几天,好让「最近提交」那一栏的相对时间看着自然。
 */
export function makeRepo(dir) {
  mkdirSync(dir, { recursive: true })
  const run = (env, ...a) =>
    execFileSync('git', a, {
      cwd: dir,
      stdio: 'pipe',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: AUTHOR.name,
        GIT_AUTHOR_EMAIL: AUTHOR.email,
        GIT_COMMITTER_NAME: AUTHOR.name,
        GIT_COMMITTER_EMAIL: AUTHOR.email,
        ...env
      }
    })
  const put = (rel, text) => {
    mkdirSync(join(dir, rel, '..'), { recursive: true })
    writeFileSync(join(dir, rel), text)
  }
  const commitAt = (hoursAgo, msg) => {
    const d = new Date(Date.now() - hoursAgo * 3600_000).toISOString()
    run({ GIT_AUTHOR_DATE: d, GIT_COMMITTER_DATE: d }, 'add', '-A')
    run({ GIT_AUTHOR_DATE: d, GIT_COMMITTER_DATE: d }, 'commit', '-q', '-m', msg)
  }

  run({}, 'init', '-q', '-b', 'main')
  // 身份写进仓库 config(被测应用自己跑的 git 不带 -c);关掉签名(全局开了签名会挂在等口令上)。
  run({}, 'config', 'user.name', AUTHOR.name)
  run({}, 'config', 'user.email', AUTHOR.email)
  run({}, 'config', 'commit.gpgsign', 'false')

  put('package.json', PKG)
  put('README.md', README)
  put('index.html', INDEX_HTML)
  put('.gitignore', 'node_modules/\ndist/\n')
  put('src/main.tsx', MAIN_TSX)
  commitAt(96, 'init: 项目骨架(Vite + React + TS)')

  put('src/utils/money.ts', MONEY_V1)
  put('src/cart.ts', CART_V1)
  commitAt(72, 'feat(cart): 购物车加减商品与总价')

  // 一个本地 bare 仓库当 origin,只推到这里 —— 后面三条就成了 Git 面板里「未推送到 origin/main」的最近提交。
  const origin = join(dir, '..', '.origin', 'acme-shop.git')
  mkdirSync(origin, { recursive: true })
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', origin], { stdio: 'pipe' })
  run({}, 'remote', 'add', 'origin', origin)
  run({}, 'push', '-q', '-u', 'origin', 'main')

  put('src/App.tsx', APP_TSX)
  put('src/components/CartSummary.tsx', SUMMARY)
  put('src/styles.css', STYLES)
  commitAt(50, 'feat(ui): 商品列表与购物车小结')

  put('src/api/orders.ts', ORDERS)
  commitAt(26, 'feat(api): 下单接口')

  put('tests/cart.test.ts', CART_TEST)
  commitAt(5, 'test(cart): 数量累加与总价')

  // 工作区:money.ts 已暂存;cart.ts 未暂存;coupons.ts 未跟踪 —— 正好是对话里那一轮改出来的东西。
  put('src/utils/money.ts', MONEY_V2)
  run({}, 'add', 'src/utils/money.ts')
  put('src/cart.ts', CART_V2)
  put('src/coupons.ts', COUPONS)
  return dir
}

// ── 对话 ────────────────────────────────────────────────────────────────────

const MERMAID = `\`\`\`mermaid
flowchart LR
  A[优惠码] --> B{有效?}
  B -- 否 --> X[提示原因]
  B -- 是 --> C{满门槛?}
  C -- 否 --> X
  C -- 是 --> D[扣减金额]
\`\`\``

const FINAL = `优惠码功能加好了,测试全部通过。

### 改了什么

- **\`src/coupons.ts\`**(新建):两种券 —— \`percent\` 按百分比打折,\`threshold\` 满 X 减 Y;过期或不满门槛时抛 \`CouponError\`。
- **\`src/cart.ts\`**:\`Cart\` 多了一个可选的 \`coupon\` 字段,\`cartTotal()\` 先算小计再扣优惠,最低到 0。
- **\`src/utils/money.ts\`**:新增 \`percentOff()\`,四舍五入到分;\`formatPrice()\` 支持负数。

### 用法

\`\`\`ts
const cart = { items: [mug, tee], coupon: { code: 'WINTER20', kind: 'percent', percent: 20, expiresAt: '2027-01-31' } }
formatPrice(cartTotal(cart)) // → "¥118.40"
\`\`\`

| 场景 | 结果 |
| --- | --- |
| \`WINTER20\`,小计 ¥148.00 | 优惠 ¥29.60 |
| \`FULL100-15\`,小计 ¥89.00 | 抛错:未满 100 元 |
| 过期的码 | 抛错:已过期 |

> 金额全程用「分」存整数,避免 \`0.1 + 0.2\` 那类浮点误差。

下一步建议在 \`CartSummary\` 里加一个输入框,把 \`CouponError\` 的提示直接显示给用户 —— 要我接着做吗?`

/** `tab.log` —— 一轮完整的「提问 → 计划 → 读 → 改 → 跑测试 → 总结」。 */
export function chatLog(repoDir) {
  const p = (rel) => join(repoDir, rel)
  const t0 = Date.now() - 22 * 60_000
  const at = (min) => t0 + min * 60_000
  let id = 1
  const tool = (min, tool, title, extra) => ({
    id: id++,
    at: at(min),
    kind: 'tool',
    toolUseId: `tu-${id}`,
    tool,
    label: `${title} ✓`,
    done: true,
    ...extra
  })
  return [
    {
      id: id++,
      at: at(0),
      kind: 'user',
      text: '给购物车加个优惠码功能:支持「按百分比打折」和「满减」两种,过期的码要拒绝。顺便把测试补上。'
    },
    {
      id: id++,
      at: at(0.3),
      kind: 'thinking',
      text: '先看 cart.ts 现在怎么算总价,再决定优惠码挂在哪一层。金额是按分存的整数,百分比折扣要注意四舍五入。',
      seconds: 6
    },
    {
      id: id++,
      at: at(0.5),
      kind: 'todos',
      todos: [
        { content: '读一遍 cart.ts 和 money.ts,确认金额的单位', status: 'completed' },
        { content: '新建 coupons.ts:两种券 + 过期校验', status: 'completed' },
        { content: 'cartTotal() 接入优惠码', status: 'completed' },
        { content: '补测试并跑一遍', status: 'completed' },
        { content: '在 CartSummary 里显示优惠金额', status: 'pending' }
      ]
    },
    tool(1, 'Read', '查看文件', { argSummary: 'cart.ts', fileRef: { filePath: p('src/cart.ts') } }),
    tool(1.2, 'Read', '查看文件', { argSummary: 'money.ts', fileRef: { filePath: p('src/utils/money.ts') } }),
    tool(1.4, 'Grep', '查看文件', { argSummary: 'cartTotal in src' }),
    {
      id: id++,
      at: at(2),
      kind: 'assistant',
      text: `金额统一用「分」存整数,很好 —— 折扣只要在 \`cartTotal()\` 里扣掉就行。结账时按这个顺序判断:\n\n${MERMAID}\n\n我先把优惠码的类型和计算单独放进 \`coupons.ts\`,再接到购物车上。`,
      endAt: at(2.2)
    },
    tool(3, 'Write', '新建文件', {
      argSummary: 'coupons.ts',
      change: { filePath: p('src/coupons.ts'), created: true, hunks: [{ oldText: '', newText: COUPONS }] }
    }),
    tool(4, 'Edit', '修改文件', {
      argSummary: 'money.ts',
      change: {
        filePath: p('src/utils/money.ts'),
        hunks: [
          {
            oldText: "export function formatPrice(cents: Cents): string {\n  return '¥' + (cents / 100).toFixed(2)\n}",
            newText:
              "export function formatPrice(cents: Cents): string {\n  const sign = cents < 0 ? '-' : ''\n  return sign + '¥' + (Math.abs(cents) / 100).toFixed(2)\n}\n\n/** 按百分比打折,结果四舍五入到分。 */\nexport function percentOff(cents: Cents, percent: number): Cents {\n  return Math.round((cents * percent) / 100)\n}"
          }
        ]
      }
    }),
    tool(5, 'Edit', '修改文件', {
      argSummary: 'cart.ts',
      change: {
        filePath: p('src/cart.ts'),
        hunks: [
          {
            oldText: 'export function cartTotal(cart: Cart): Cents {\n  return subtotal(cart)\n}',
            newText:
              'export function cartTotal(cart: Cart, now = new Date()): Cents {\n  const base = subtotal(cart)\n  if (!cart.coupon) return base\n  return Math.max(0, base - applyCoupon(cart.coupon, base, now))\n}'
          }
        ]
      }
    }),
    tool(7, 'Bash', '运行一个命令', {
      argSummary: 'npm test',
      brief: '跑一遍单元测试',
      detail: 'npm test',
      output:
        ' RUN  v2.1.8\n\n ✓ tests/cart.test.ts (6 tests) 4ms\n ✓ tests/coupons.test.ts (6 tests) 3ms\n\n Test Files  2 passed (2)\n      Tests  12 passed (12)\n   Duration  412ms'
    }),
    { id: id++, at: at(8), kind: 'assistant', text: FINAL, endAt: at(8.6) }
  ]
}

// ── 待办 ────────────────────────────────────────────────────────────────────

const WORKFLOW = { active: ['TODO', 'NEXT', 'WAITING', 'SOMEDAY'], done: ['DONE', 'CANCELLED'] }

function dayAt(offsetDays, h, m = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

/** 今天之内、离现在 `min` 分钟的时刻(跨午夜就贴到 23:50)。 */
function laterToday(min) {
  const d = new Date(Date.now() + min * 60_000)
  const end = new Date()
  end.setHours(23, 50, 0, 0)
  return (d > end ? end : d).toISOString()
}

export function tasksSeed() {
  const t = (id, title, extra = {}) => ({
    id,
    title,
    state: 'TODO',
    tags: [],
    recurrence: null,
    createdAt: dayAt(-3, 10),
    source: { kind: 'manual' },
    ...extra
  })
  return {
    version: 1,
    workflow: WORKFLOW,
    clocks: [],
    tasks: [
      t('t1', '优惠码:CartSummary 加输入框和错误提示', { state: 'NEXT', tags: ['acme-shop'], scheduled: laterToday(40), priority: 'A' }),
      t('t2', '评审结账页的新设计稿', { scheduled: laterToday(120), tags: ['设计'] }),
      t('t3', '等支付网关开通测试账号', { state: 'WAITING', tags: ['acme-shop'], notes: '已经发了申请,对方说两个工作日内回复。' }),
      t('t4', '整理本周发版说明', { scheduled: laterToday(200), deadline: dayAt(1, 18) }),
      t('t5', '每周一:看一眼依赖更新', {
        scheduled: dayAt(0, 9, 30),
        recurrence: { every: 1, unit: 'week', from: 'scheduled' },
        source: { kind: 'butler' }
      }),
      t('t6', '给商品图加懒加载', { scheduled: dayAt(1, 10), tags: ['acme-shop', '性能'] }),
      t('t7', '续订域名 acme-shop.example', { deadline: dayAt(5, 12), tags: ['运维'] }),
      t('t8', '读完《重构》第 6 章', { state: 'SOMEDAY', tags: ['学习'] }),
      t('t9', '修复移动端购物车按钮错位', { state: 'DONE', scheduled: dayAt(-1, 15), closedAt: dayAt(-1, 16, 20), tags: ['acme-shop'] }),
      t('t10', '交周报', { scheduled: dayAt(-1, 17), tags: ['例行'] })
    ]
  }
}

// ── 待办清单 / 周看板 ────────────────────────────────────────────────────────

/**
 * 看板图里的「现在」:一个没有节假日的周二上午。渲染层用 page.clock 钉在这一刻(见 take-shots 的 pinClock),
 * 否则周末截出来的看板是空的,赶上假期还会多一列灰底。
 */
export const BOARD_NOW = new Date(2027, 0, 12, 10, 50, 0, 0)

export const schedSeed = () => ({
  projects: [
    { tag: '结账改版', color: '#5b7fd6' },
    { tag: '稳定性', color: '#3f9e8a' },
    { tag: '官网', color: '#c0803a' }
  ],
  byTitle: {},
  workSpans: [
    { start: 570, end: 720 },
    { start: 810, end: 1110 }
  ]
})

/** 带估时、项目、优先级、跨天、「等别人」的一周。`day(n)`:n=0 是 BOARD_NOW 那天;不给钟点 = 只排到那一天。 */
export function boardTasksSeed() {
  const day = (n, h = 0, m = 0) => {
    const d = new Date(BOARD_NOW)
    d.setDate(d.getDate() + n)
    d.setHours(h, m, 0, 0)
    return d.toISOString()
  }
  let rank = 0
  const t = (id, title, project, effortMin, extra = {}) => ({
    id,
    title,
    state: 'TODO',
    tags: [],
    ...(project ? { userTags: [project] } : {}),
    ...(effortMin ? { effortMin } : {}),
    rank: (rank += 1000),
    recurrence: null,
    createdAt: day(-4, 10),
    source: { kind: 'manual' },
    ...extra
  })
  return {
    version: 1,
    workflow: WORKFLOW,
    clocks: [
      { id: 'c1', taskId: 'b5', start: day(0, 9, 35), end: day(0, 10, 5) },
      { id: 'c2', taskId: 'b3', start: day(0, 10, 5), end: day(0, 10, 45) }
    ],
    tasks: [
      t('b1', '梳理优惠码规则', '结账改版', 120, { state: 'DONE', scheduled: day(-1), closedAt: day(-1, 11, 40) }),
      t('b2', '修复移动端购物车按钮错位', '结账改版', 60, { state: 'DONE', scheduled: day(-1), closedAt: day(-1, 15, 10) }),
      t('b3', '购物车加优惠码输入框', '结账改版', 180, { scheduled: day(0), priority: 'A' }),
      t('b4', '评审结账页新设计稿', '结账改版', 60, { scheduled: day(0, 15), pinned: true }),
      t('b5', '看一眼依赖更新', '稳定性', 30, {
        scheduled: day(0),
        state: 'DONE',
        closedAt: day(0, 10, 5)
      }),
      t('b14', '回复上周的三条反馈', '官网', 60, { scheduled: day(0) }),
      t('b15', '每周巡检证书和备份', '稳定性', 60, {
        scheduled: day(1),
        recurrence: { every: 1, unit: 'week', from: 'scheduled' }
      }),
      t('b6', '优惠码的后端校验和限次', '结账改版', 180, { scheduled: day(1), priority: 'A' }),
      t('b7', '商品图懒加载', '官网', 120, { scheduled: day(1) }),
      t('b8', '结账页联调', '结账改版', 540, { scheduled: day(2), spanDays: 2 }),
      t('b16', '补结账流程的端到端测试', '稳定性', 120, { scheduled: day(2) }),
      t('b9', '整理发版说明', '官网', 60, { scheduled: day(3), deadline: day(3, 18) }),
      t('b10', '慢查询排查', '稳定性', 180),
      t('b11', '续订域名 acme-shop.example', '稳定性', 30, { deadline: day(8, 12) }),
      t('b12', '首页文案改一版', '官网', 90),
      t('b13', '等支付网关开通测试账号', '结账改版', 0, { waiting: true, notes: '申请已经发出,对方说两个工作日内回复。' })
    ]
  }
}

// ── 交给助理盯着的事(「规矩」)──────────────────────────────────────────────

const rule = (id, text, trigger, action, extra = {}) => ({
  id, text, trigger, action, enabled: true, cooldownMin: 60, source: 'user', createdAt: dayAt(-6, 10), ...extra
})
const pad2 = (n) => String(n).padStart(2, '0')

/** 助理面板图用:一条此刻刚好到点的规矩,runRules 一跑就挂进「需要你关注」。 */
export function rulesDueNow() {
  const d = new Date()
  return [
    rule('r-due', '每天看一眼线上报错', { kind: 'at', at: `${pad2(d.getHours())}:${pad2(d.getMinutes())}` },
      { kind: 'attention', title: '看一眼线上报错', meta: '你交给我每天提醒的' })
  ]
}

/** 设置页图用:三种触发 / 三种动作各一条。今天的都标成跑过了 —— 截图时不真的触发。 */
export function rulesList() {
  const d = new Date()
  const today = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
  return {
    rules: [
      rule('r-brief', '每个工作日早上把昨天的进展和今天要做的事理一遍', { kind: 'at', at: '09:30' },
        { kind: 'ask_butler', ask: '看一遍昨天做完的和今天排的待办,理成三五句话' }, { window: { days: [1, 2, 3, 4, 5] } }),
      rule('r-week', '每周五 18:30 提醒我写周报', { kind: 'at', at: '18:30' }, { kind: 'attention', title: '写周报' }, { window: { days: [5] } }),
      rule('r-clock', '工作时间里连续 10 分钟没在计时就提醒我', { kind: 'when', signal: 'task_running', test: { op: 'off' }, forMin: 10 },
        { kind: 'notify', title: '还没开始计时' }, { window: { workHours: true } }),
      rule('r-over', '逾期的事攒到 3 条就告诉我', { kind: 'when', signal: 'overdue', test: { op: 'atLeast', n: 3 }, forMin: 0 },
        { kind: 'attention', title: '有几件事逾期了' })
    ],
    ruleStates: {
      'r-brief': { lastFireKey: today, lastFiredAt: dayAt(0, 9, 30), fires: 4 },
      'r-week': { lastFiredAt: dayAt(-5, 18, 30), fires: 1 },
      'r-clock': { lastFiredAt: dayAt(-1, 15, 20), fires: 6 }
    }
  }
}
