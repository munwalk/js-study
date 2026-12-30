<script setup>
import { withBase } from 'vitepress'
import { data } from './concepts.data.mjs'
const chapters = data.nodes.filter((n) => n.kind === 'chapter')
const problems = data.nodes.filter((n) => n.kind === 'problem')
const concepts = data.nodes.filter((n) => n.kind === 'concept')
const inside = (page) => concepts.filter((c) => c.page === page)
</script>

<template>
  <div class="book">
    <p class="count">지금까지 {{ chapters.length }}장, 개념 {{ concepts.length }}개, 문제 {{ problems.length }}개</p>
    <ol class="toc">
      <li v-for="(c, i) in chapters" :key="c.id">
        <a class="chapter" :href="withBase(c.id)"><span class="no">{{ i + 1 }}장</span>{{ c.title }}</a>
        <ul>
          <li v-for="k in inside(c.page)" :key="k.id"><a :href="withBase(k.id)">{{ k.title }}</a></li>
        </ul>
      </li>
    </ol>
    <template v-if="problems.length">
      <p class="part">부록. 문제 풀이</p>
      <ul class="toc-problems">
        <li v-for="p in problems" :key="p.id"><a :href="withBase(p.id)">{{ p.title }}</a></li>
      </ul>
    </template>
  </div>
</template>

<style scoped>
.count { color: var(--vp-c-text-2); }
.book ol, .book ul { list-style: none; padding: 0; margin: 0; }
.toc > li { padding: 18px 0; border-top: 1px solid var(--vp-c-divider); margin: 0; }
.book a { text-decoration: none; color: var(--vp-c-text-1); font-weight: 400; }
.book a:hover { color: var(--vp-c-brand-1); }
.book a.chapter { font-size: 18px; font-weight: 600; }
.no { display: inline-block; width: 56px; color: var(--vp-c-text-2); font-size: 15px; font-weight: 500; }
.toc ul { padding-left: 56px; margin-top: 6px; }
.toc ul li { margin: 2px 0; }
.toc ul a { color: var(--vp-c-text-2); }
.part { font-size: 18px; font-weight: 600; padding-top: 18px; border-top: 1px solid var(--vp-c-divider); margin-bottom: 6px; }
.toc-problems { padding-left: 56px !important; }
@media (max-width: 480px) { .toc ul, .toc-problems { padding-left: 0 !important; } }
</style>
