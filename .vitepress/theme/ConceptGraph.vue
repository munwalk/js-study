<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data } from './concepts.data.mjs'

const router = useRouter()
const svg = ref(null)
const q = ref('')
const hover = ref(null)
const part = ref(null) // 골라 보는 장. null이면 전체
const view = reactive({ x: 0, y: 0, k: 1, w: 900, h: 560 }) // 가운데 위치, 확대 배율, 화면 크기

const pages = data.nodes.filter((n) => n.kind === 'chapter').map((n) => n.id)
const hue = (n) => (n.kind === 'problem' ? null : Math.round((pages.indexOf(n.page) * 137.5 + 230) % 360))
const size = { chapter: 13, concept: 7, problem: 7 }
const parts = [...new Map(data.nodes.filter((n) => n.kind === 'chapter').map((n) => [n.part, n.partTitle]))]

// 처음 위치: 같은 절끼리 모아서 원 모양으로. 열 때마다 같은 그림이 나옴
const nodes = reactive(
  data.nodes.map((n, i) => {
    const c = Math.max(pages.indexOf(n.page), 0)
    const a = (c / Math.max(pages.length, 1)) * Math.PI * 2
    return {
      ...n, label: n.kind === 'chapter' && n.no ? `${n.no}. ${n.title}` : n.title, h: hue(n), vx: 0, vy: 0,
      x: Math.cos(a) * 420 + 16 * Math.sqrt(i + 1) * Math.cos(i * 2.4),
      y: Math.sin(a) * 300 + 16 * Math.sqrt(i + 1) * Math.sin(i * 2.4),
    }
  }),
)
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
const links = data.links.map((l) => ({ ...l, s: byId[l.a], t: byId[l.b] }))
const degree = {}
for (const l of links) { degree[l.a] = (degree[l.a] ?? 0) + 1; degree[l.b] = (degree[l.b] ?? 0) + 1 }

let heat = 1
let held = null
function step() {
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i]
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j]
      const dx = a.x - b.x || 0.1, dy = a.y - b.y || 0.1
      const d2 = Math.max(dx * dx + dy * dy, 900)
      const f = (70000 * heat) / d2 / Math.sqrt(d2)
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f
    }
    a.vx -= a.x * 0.006 * heat; a.vy -= a.y * 0.011 * heat
  }
  for (const l of links) {
    const same = l.s.page === l.t.page
    const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y
    const d = Math.hypot(dx, dy) || 1
    const f = ((d - (same ? 110 : 260)) / d) * (l.type === 'in' ? 0.12 : same ? 0.05 : 0.015) * heat
    l.s.vx += dx * f; l.s.vy += dy * f; l.t.vx -= dx * f; l.t.vy -= dy * f
  }
  for (const n of nodes) {
    if (held !== n) { n.x += n.vx; n.y += n.vy }
    n.vx *= 0.6; n.vy *= 0.6
  }
  heat *= 0.985
}
for (let i = 0; i < 350; i++) step()

const shown = computed(() => (part.value === null ? nodes : nodes.filter((n) => n.part === part.value)))
const shownIds = computed(() => new Set(shown.value.map((n) => n.id)))
const shownLinks = computed(() => links.filter((l) => shownIds.value.has(l.a) && shownIds.value.has(l.b)))

// 확대, 축소, 이동
const MIN = 0.15, MAX = 4
const clamp = (k) => Math.min(MAX, Math.max(MIN, k))
const box = computed(() => `${view.x - view.w / 2 / view.k} ${view.y - view.h / 2 / view.k} ${view.w / view.k} ${view.h / view.k}`)
function fit() {
  const list = shown.value
  if (!list.length) return
  const xs = list.map((n) => n.x), ys = list.map((n) => n.y)
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  view.x = (x0 + x1) / 2; view.y = (y0 + y1) / 2
  view.k = clamp(Math.min((view.w - 130) / (x1 - x0 || 1), (view.h - 90) / (y1 - y0 || 1), 1.6))
}
// px, py: 화면에서 고정할 지점 (없으면 가운데)
function zoom(factor, px = view.w / 2, py = view.h / 2) {
  const k = clamp(view.k * factor)
  const dx = px - view.w / 2, dy = py - view.h / 2
  view.x += dx / view.k - dx / k
  view.y += dy / view.k - dy / k
  view.k = k
}
const local = (e) => { const r = svg.value.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
function wheel(e) {
  e.preventDefault()
  const d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY
  zoom(Math.exp(-Math.max(-200, Math.min(200, d)) * 0.002), ...local(e))
}
function pick(id) { part.value = id; hover.value = null; fit() }

let raf = 0
function run() { step(); raf = heat > 0.02 || held ? requestAnimationFrame(run) : 0 }
function wake() { heat = Math.max(heat, 0.25); if (!raf) raf = requestAnimationFrame(run) }

// 빈 곳을 끌면 이동, 점을 끌면 점이 움직임, 두 손가락이면 확대
const touches = new Map()
const grabbing = ref(false)
let moved = false, startAt = [0, 0], pinch = 0
function down(e, n = null) {
  if (e.button) return
  if (!touches.size) { moved = false; startAt = [e.clientX, e.clientY]; held = n }
  touches.set(e.pointerId, local(e))
  if (touches.size === 2) { held = null; moved = true; pinch = 0 }
}
function move(e) {
  const prev = touches.get(e.pointerId)
  if (!prev) return
  const now = local(e)
  if (!moved && Math.hypot(e.clientX - startAt[0], e.clientY - startAt[1]) < 5) return
  moved = true
  touches.set(e.pointerId, now)
  if (touches.size === 2) {
    const [a, b] = [...touches.values()]
    const d = Math.hypot(a[0] - b[0], a[1] - b[1])
    if (pinch) zoom(d / pinch, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    pinch = d
  } else if (held) {
    held.x = view.x + (now[0] - view.w / 2) / view.k
    held.y = view.y + (now[1] - view.h / 2) / view.k
    wake()
  } else {
    grabbing.value = true
    view.x -= (now[0] - prev[0]) / view.k
    view.y -= (now[1] - prev[1]) / view.k
  }
}
function up(e) { touches.delete(e.pointerId); pinch = 0; if (!touches.size) { held = null; grabbing.value = false } }
function open(n) { if (!moved) router.go(withBase(n.id)) }

let watcher
onMounted(() => {
  let first = true
  watcher = new ResizeObserver(() => {
    if (!svg.value?.clientWidth) return
    view.w = svg.value.clientWidth; view.h = svg.value.clientHeight
    if (first) {
      first = false
      if (view.w < 500) for (const n of nodes) [n.x, n.y] = [n.y, n.x] // 폰에서는 지도를 세로로 세움
      fit()
    }
  })
  watcher.observe(svg.value)
  svg.value.addEventListener('wheel', wheel, { passive: false })
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf); watcher?.disconnect()
  removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
})

// 올려놓은 개념이나 검색한 개념과 이어진 것만 진하게
const lit = computed(() => {
  const k = q.value.trim().toLowerCase()
  const core = hover.value ? [hover.value] : k ? nodes.filter((n) => (n.title + ' ' + n.def).toLowerCase().includes(k)).map((n) => n.id) : null
  if (!core) return null
  const set = new Set(core)
  for (const l of links) { if (core.includes(l.a)) set.add(l.b); if (core.includes(l.b)) set.add(l.a) }
  return set
})
const on = (id) => !lit.value || lit.value.has(id)
const info = computed(() => (hover.value ? byId[hover.value] : null))

const radius = (n) => (size[n.kind] * Math.min(1.5, Math.max(0.7, Math.sqrt(view.k)))) / view.k
const font = (n) => (n.kind === 'chapter' ? 15 : 13)
// 글자끼리 겹치면 덜 중요한 이름을 숨김. 확대하면 자리가 생겨서 다시 나타남
const labels = computed(() => {
  const rank = (n) => (n.id === hover.value ? 1e6 : 0) + (lit.value?.has(n.id) ? 1e4 : 0) + (n.kind === 'chapter' ? 1e3 : 0) + (degree[n.id] ?? 0)
  const taken = [], out = new Set()
  for (const n of [...shown.value].sort((a, b) => rank(b) - rank(a))) {
    const f = font(n)
    let w = 0
    for (const c of n.label) w += c.charCodeAt(0) > 255 ? f * 0.95 : f * 0.58
    const x = n.x * view.k - w / 2, y = (n.y + radius(n)) * view.k + 3
    const r = [x - 4, y, x + w + 4, y + f + 4]
    if (taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) continue
    taken.push(r); out.add(n.id)
  }
  return out
})
</script>

<template>
  <div class="graph">
    <input v-model="q" class="concept-input" type="search" placeholder="개념을 치면 이어진 것만 보여요" aria-label="지도에서 개념 찾기" />
    <div v-if="parts.length > 1" class="chips" role="group" aria-label="장 고르기">
      <button type="button" :aria-pressed="part === null" @click="pick(null)">전체</button>
      <button v-for="[id, title] in parts" :key="id" type="button" :aria-pressed="part === id" @click="pick(id)">{{ id === 99 ? title : `${id}장. ${title}` }}</button>
    </div>
    <div class="stage">
      <svg ref="svg" :viewBox="box" role="group" aria-label="개념 지도" :class="{ grabbing }" @pointerdown="down($event)">
        <line v-for="l in shownLinks" :key="l.a + l.b" :x1="l.s.x" :y1="l.s.y" :x2="l.t.x" :y2="l.t.y"
          :class="[l.type, { dim: !(on(l.a) && on(l.b)), lit: lit && on(l.a) && on(l.b) }]" />
        <g v-for="n in shown" :key="n.id" role="link" tabindex="0" :aria-label="n.label" :class="['node', n.kind, { dim: !on(n.id) }]"
          @keydown.enter="router.go(withBase(n.id))"
          @pointerdown.stop="down($event, n)" @click="open(n)"
          @pointerenter="hover = n.id" @pointerleave="hover = null" @focus="hover = n.id" @blur="hover = null">
          <circle :cx="n.x" :cy="n.y" :r="radius(n) + 8 / view.k" fill="transparent" />
          <circle class="dot" :cx="n.x" :cy="n.y" :r="radius(n)" :style="n.h === null ? null : { '--h': n.h }" />
          <text v-if="labels.has(n.id)" :x="n.x" :y="n.y + radius(n) + (font(n) + 2) / view.k"
            :style="{ fontSize: font(n) / view.k + 'px', strokeWidth: 4 / view.k + 'px' }">{{ n.label }}</text>
        </g>
      </svg>
      <div class="zoom">
        <button type="button" aria-label="확대" title="확대" @click="zoom(1.4)">+</button>
        <button type="button" aria-label="축소" title="축소" @click="zoom(1 / 1.4)">−</button>
        <button type="button" class="all" @click="fit">맞춤</button>
      </div>
    </div>
    <p class="info" aria-live="polite">
      <template v-if="info"><strong>{{ info.label }}</strong> {{ info.def }}</template>
      <template v-else>휠로 확대하고, 빈 곳을 끌어서 옮겨요. 점을 누르면 그 노트로 가요.</template>
    </p>
  </div>
</template>

<style scoped>
.chips { display: flex; flex-wrap: wrap; gap: 8px; margin: 4px 0 12px; }
.chips button { padding: 6px 12px; font-size: 14px; border: 1px solid var(--vp-c-divider); border-radius: 8px; color: var(--vp-c-text-2); }
.chips button:hover { color: var(--vp-c-text-1); border-color: var(--vp-c-text-3); }
.chips button[aria-pressed='true'] { background: var(--vp-c-brand-3); border-color: var(--vp-c-brand-3); color: #fff; }
.stage { position: relative; }
svg { display: block; width: 100%; height: min(68vh, 640px); border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); touch-action: none; cursor: grab; }
svg.grabbing { cursor: grabbing; }
.zoom { position: absolute; right: 12px; bottom: 12px; display: flex; flex-direction: column; border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; background: var(--vp-c-bg); }
.zoom button { width: 44px; height: 40px; font-size: 20px; color: var(--vp-c-text-1); }
.zoom button + button { border-top: 1px solid var(--vp-c-divider); }
.zoom button:hover { background: var(--vp-c-bg-soft); }
.zoom .all { font-size: 13px; }
button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: -2px; }
line { stroke: var(--vp-c-text-3); stroke-width: 1px; vector-effect: non-scaling-stroke; opacity: .4; transition: opacity .15s; }
line.link { stroke: var(--vp-c-brand-1); }
line.lit { stroke-width: 2px; opacity: 1; }
.node { cursor: pointer; transition: opacity .15s; outline: none; user-select: none; }
.dot { --h: 0; fill: hsl(var(--h) 55% 50%); vector-effect: non-scaling-stroke; }
.problem .dot { fill: var(--vp-c-bg); stroke: var(--vp-c-text-2); stroke-width: 2px; }
.node:focus-visible .dot { stroke: var(--vp-c-text-1); stroke-width: 3px; }
text { text-anchor: middle; fill: var(--vp-c-text-1); paint-order: stroke; stroke: var(--vp-c-bg-soft); }
.chapter text { font-weight: 700; }
.node.dim { opacity: .15; }
line.dim { opacity: .06; }
.info { min-height: 48px; margin: 10px 0 0; color: var(--vp-c-text-2); }
.info strong { color: var(--vp-c-text-1); margin-right: 6px; }
@media (max-width: 640px) { svg { height: 420px; } }
@media (prefers-reduced-motion: reduce) { .node, line { transition: none; } }
</style>
