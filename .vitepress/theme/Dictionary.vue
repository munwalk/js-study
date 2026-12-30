<script setup>
import { computed, ref } from 'vue'
import { withBase } from 'vitepress'
import { data } from './concepts.data.mjs'
const q = ref('')
const chapter = Object.fromEntries(data.nodes.filter((n) => n.kind === 'chapter').map((n) => [n.page, n.title]))
const all = data.nodes
  .filter((n) => n.kind === 'concept')
  .sort((a, b) => a.title.localeCompare(b.title, 'ko'))
const list = computed(() => {
  const k = q.value.trim().toLowerCase()
  return k ? all.filter((n) => (n.title + ' ' + n.def + ' ' + chapter[n.page]).toLowerCase().includes(k)) : all
})
</script>

<template>
  <div>
    <input v-model="q" class="concept-input" type="search" placeholder="개념 이름이나 뜻으로 찾기" aria-label="개념 찾기" />
    <dl class="dict">
      <div v-for="n in list" :key="n.id">
        <dt><a :href="withBase(n.id)">{{ n.title }}</a> <span>{{ chapter[n.page] }}</span></dt>
        <dd>{{ n.def || '아직 한 줄 정의가 없어요' }}</dd>
      </div>
    </dl>
    <p v-if="!list.length">"{{ q }}"에 맞는 개념이 아직 없어요. memo.md에 써서 추가해 보세요.</p>
  </div>
</template>

<style scoped>
.dict > div { padding: 14px 0; border-bottom: 1px solid var(--vp-c-divider); }
.dict dt { font-weight: 600; }
.dict dt span { margin-left: 8px; font-size: 13px; font-weight: 400; color: var(--vp-c-text-2); }
.dict dd { margin: 4px 0 0; }
</style>

<style>
.concept-input {
  width: 100%; padding: 10px 14px; margin: 16px 0 8px; font-size: 16px;
  border: 1px solid var(--vp-c-divider); border-radius: 8px;
  background: var(--vp-c-bg-soft); color: var(--vp-c-text-1);
}
.concept-input:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
</style>
