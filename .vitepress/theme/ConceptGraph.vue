<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef } from 'vue'
import { useRouter, withBase } from 'vitepress'
import { data } from './concepts.data.mjs'

const router = useRouter()
const svg = ref(null)
const q = ref('')
const hover = ref(null)
const box = ref('-300 -220 600 440')
const unit = ref(1) // 화면이 작아도 글자 크기는 그대로 보이게
const drag = shallowRef(null)

const pages = data.nodes.filter((n) => n.kind === 'chapter').map((n) => n.id)
const hue = (n) => (n.kind === 'problem' ? null : Math.round((pages.indexOf(n.page) * 137.5 + 230) % 360))
const size = { chapter: 13, concept: 7, problem: 7 }

// 처음 위치는 고정된 나선 모양이라 열 때마다 같은 그림이 나옴
const nodes = reactive(
  data.nodes.map((n, i) => ({
    ...n, r: size[n.kind], h: hue(n), vx: 0, vy: 0,
    x: 70 * Math.sqrt(i + 1) * Math.cos(i * 2.4),
    y: 70 * Math.sqrt(i + 1) * Math.sin(i * 2.4),
  })),
)
const byId = Object.fromEntries(nodes.map((n) => [n.id, n]))
const links = data.links.map((l) => ({ ...l, s: byId[l.a], t: byId[l.b] }))

let heat = 1
function step() {
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i]
    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j]
      const dx = a.x - b.x || 0.1, dy = a.y - b.y || 0.1
      const d2 = Math.max(dx * dx + dy * dy, 900)
      const f = (60000 * heat) / d2 / Math.sqrt(d2)
      a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f
    }
    a.vx -= a.x * 0.012 * heat; a.vy -= a.y * 0.02 * heat
  }
  for (const l of links) {
    const dx = l.t.x - l.s.x, dy = l.t.y - l.s.y
    const d = Math.hypot(dx, dy) || 1
    const f = ((d - (l.type === 'in' ? 95 : 170)) / d) * 0.12 * heat
    l.s.vx += dx * f; l.s.vy += dy * f; l.t.vx -= dx * f; l.t.vy -= dy * f
  }
  for (const n of nodes) {
    if (drag.value?.node !== n) { n.x += n.vx; n.y += n.vy }
    n.vx *= 0.6; n.vy *= 0.6
  }
  heat *= 0.985
}
function fit() {
  if (!nodes.length) return
  const pad = 70
  const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y)
  let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad / 2, y1 = Math.max(...ys) + pad
  const narrow = (svg.value?.clientWidth ?? 700) < 500
  const minW = narrow ? 320 : 560
  if (x1 - x0 < minW) { const c = (x0 + x1) / 2; x0 = c - minW / 2; x1 = c + minW / 2 }
  box.value = `${x0} ${y0} ${x1 - x0} ${y1 - y0}`
  if (svg.value) unit.value = Math.max(1, Math.max((x1 - x0) / svg.value.clientWidth, (y1 - y0) / svg.value.clientHeight) * (narrow ? 0.85 : 1))
}
for (let i = 0; i < 350; i++) step()
fit()

let raf = 0
function run() { step(); raf = heat > 0.02 || drag.value ? requestAnimationFrame(run) : 0 }
function wake() { heat = Math.max(heat, 0.4); if (!raf) raf = requestAnimationFrame(run) }
function point(e) {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.value.getScreenCTM().inverse())
  return [p.x, p.y]
}
let moved = false
function down(e, n) { moved = false; drag.value = { node: n, x: e.clientX, y: e.clientY } }
function move(e) {
  const d = drag.value
  if (!d) return
  if (!moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return
  moved = true
  ;[d.node.x, d.node.y] = point(e)
  wake()
}
function up() { drag.value = null }
function open(n) { if (!moved) router.go(withBase(n.id)) }

function start() {
  // 폰에서는 지도를 세로로 세움
  if (svg.value.clientWidth < 500) for (const n of nodes) [n.x, n.y] = [n.y, n.x]
  fit()
}
onMounted(() => { start(); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up) })
onBeforeUnmount(() => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up) })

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
</script>

<template>
  <div class="graph">
    <input v-model="q" class="concept-input" type="search" placeholder="개념을 치면 이어진 것만 보여요" aria-label="지도에서 개념 찾기" />
    <svg ref="svg" :viewBox="box" role="group" aria-label="개념 지도">
      <line v-for="l in links" :key="l.a + l.b" :x1="l.s.x" :y1="l.s.y" :x2="l.t.x" :y2="l.t.y"
        :class="[l.type, { dim: !(on(l.a) && on(l.b)) }]" />
      <g v-for="n in nodes" :key="n.id" role="link" tabindex="0" :aria-label="n.title" :class="['node', n.kind, { dim: !on(n.id) }]"
        @keydown.enter="router.go(withBase(n.id))"
        @pointerdown="down($event, n)" @click="open(n)"
        @pointerenter="hover = n.id" @pointerleave="hover = null" @focus="hover = n.id" @blur="hover = null">
        <circle :cx="n.x" :cy="n.y" :r="n.r + 8" fill="transparent" />
        <circle class="dot" :cx="n.x" :cy="n.y" :r="n.r" :style="n.h === null ? null : { '--h': n.h }" />
        <text :x="n.x" :y="n.y + n.r + 14 * unit" :style="{ fontSize: (n.kind === 'chapter' ? 14 : 12) * unit + 'px', strokeWidth: 4 * unit + 'px' }">{{ n.title }}</text>
      </g>
    </svg>
    <p class="info" aria-live="polite">
      <template v-if="info"><strong>{{ info.title }}</strong> {{ info.def }}</template>
      <template v-else>큰 점은 장, 작은 점은 개념, 빈 점은 문제예요. 점을 누르면 그 노트로 가요.</template>
    </p>
  </div>
</template>

<style scoped>
svg { display: block; width: 100%; height: min(62vh, 560px); border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); touch-action: pan-y; }
line { stroke: var(--vp-c-text-3); stroke-width: 1; opacity: .45; transition: opacity .15s; }
line.link { stroke: var(--vp-c-brand-1); stroke-width: 2; opacity: .85; }
.node { cursor: pointer; transition: opacity .15s; outline: none; user-select: none; }
.dot { --h: 0; fill: hsl(var(--h) 55% 50%); }
.problem .dot { fill: var(--vp-c-bg); stroke: var(--vp-c-text-2); stroke-width: 2; }

.node:focus-visible .dot { stroke: var(--vp-c-text-1); stroke-width: 3; }
text { text-anchor: middle; font-size: 12px; fill: var(--vp-c-text-1); paint-order: stroke; stroke: var(--vp-c-bg-soft); stroke-width: 4px; }
.chapter text { font-size: 14px; font-weight: 700; }
.node.dim { opacity: .18; }
line.dim { opacity: .08; }
.info { min-height: 48px; margin: 10px 0 0; color: var(--vp-c-text-2); }
.info strong { color: var(--vp-c-text-1); margin-right: 6px; }
@media (max-width: 640px) { svg { height: 400px; } }
@media (prefers-reduced-motion: reduce) { .node, line { transition: none; } }
</style>
