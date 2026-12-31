<script setup>
import { withBase } from 'vitepress'
import { data } from './concepts.data.mjs'
import { PARTS } from '../parts.mjs'
const notes = Object.fromEntries(data.nodes.filter((n) => n.kind === 'chapter').map((n) => [n.id.split('/').pop(), n]))
const chapters = PARTS.map((p, i) => ({
  no: i + 1,
  title: p.title,
  list: p.sections.map(([file, title], j) => ({ no: `${i + 1}-${j + 1}`, title: notes[file]?.title ?? title, url: notes[file]?.id })),
}))
const flat = chapters.flatMap((c) => c.list)
const done = flat.filter((s) => s.url).length
// 마지막으로 쓴 절 바로 뒤의 빈 절이 "다음"
const next = flat.slice(flat.findLastIndex((s) => s.url) + 1).find((s) => !s.url)
const extra = Object.values(notes).filter((n) => n.part === 99)
const problems = data.nodes.filter((n) => n.kind === 'problem')
</script>

<template>
  <div class="book">
    <p class="count">전체 {{ flat.length }}절 중 {{ done }}절 정리함</p>
    <section v-for="c in chapters" :key="c.no" :class="{ todo: !c.list.some((s) => s.url) }">
      <p class="part">{{ c.no }}장. {{ c.title }}</p>
      <ul>
        <li v-for="s in c.list" :key="s.no">
          <a v-if="s.url" :href="withBase(s.url)"><span class="no">{{ s.no }}</span>{{ s.title }}</a>
          <span v-else class="empty"><span class="no">{{ s.no }}</span>{{ s.title }}<b v-if="s === next">다음</b></span>
        </li>
      </ul>
    </section>
    <section v-if="extra.length">
      <p class="part">그 밖에</p>
      <ul><li v-for="n in extra" :key="n.id"><a :href="withBase(n.id)">{{ n.title }}</a></li></ul>
    </section>
    <section v-if="problems.length">
      <p class="part">문제 풀이</p>
      <ul><li v-for="p in problems" :key="p.id"><a :href="withBase(p.id)">{{ p.title }}</a></li></ul>
    </section>
  </div>
</template>

<style scoped>
.count { color: var(--vp-c-text-2); margin-bottom: 16px !important; }
section { display: grid; grid-template-columns: 190px 1fr; padding: 12px 0; border-top: 1px solid var(--vp-c-divider); }
.part { margin: 0 !important; font-size: 16px; font-weight: 700; line-height: 30px !important; }
.todo .part { color: var(--vp-c-text-3); font-weight: 500; }
ul { list-style: none; margin: 0 !important; padding: 0 !important; }
li { margin: 0 !important; line-height: 30px !important; font-size: 16px; }
li a, .empty { display: block; }
.book li a { color: var(--vp-c-text-1); font-weight: 500; text-decoration: none; }
.book li a:hover { color: var(--vp-c-brand-1); }
.empty { color: var(--vp-c-text-3); }
.no { display: inline-block; width: 44px; font-variant-numeric: tabular-nums; }
b { margin-left: 10px; color: var(--vp-c-brand-1); font-size: 13px; font-weight: 600; }
@media (max-width: 560px) { section { grid-template-columns: 1fr; } }
</style>
