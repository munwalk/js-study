<script setup>
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data } from './concepts.data.mjs'
const { page } = useData()
const byId = Object.fromEntries(data.nodes.map((n) => [n.id, n]))
// 이 페이지에서 건 링크 + 다른 노트가 이 페이지로 건 링크
const related = computed(() => {
  const here = '/' + page.value.relativePath.replace(/\.md$/, '')
  const out = new Map()
  for (const l of data.links) {
    const a = byId[l.a], b = byId[l.b]
    if (a.page === b.page) continue
    if (a.page === here) out.set(b.id, b)
    if (b.page === here) out.set(a.id, a)
  }
  return [...out.values()]
})
</script>

<template>
  <section v-if="related.length" class="related" aria-label="연결된 개념">
    <p>연결된 개념</p>
    <a v-for="n in related" :key="n.id" :href="withBase(n.id)">{{ n.title }}</a>
  </section>
</template>

<style scoped>
.related { margin-top: 40px; padding-top: 20px; border-top: 1px solid var(--vp-c-divider); display: flex; flex-wrap: wrap; gap: 8px; }
.related p { width: 100%; font-weight: 600; margin: 0 0 4px; }
.related a { padding: 5px 12px; border-radius: 8px; background: var(--vp-c-bg-soft); font-size: 14px; color: var(--vp-c-text-1); }
.related a:hover { color: var(--vp-c-brand-1); }
</style>
