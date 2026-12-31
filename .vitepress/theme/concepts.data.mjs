// 노트를 읽어서 개념 목록(nodes)과 연결(links)을 자동으로 만듦
// 개념 하나 = 노트 안의 ## 제목 하나, 연결 = 본문에 건 링크
import { createContentLoader } from 'vitepress'
import { locate } from '../parts.mjs'

const text = (html) =>
  html
    .replace(/<a class="header-anchor"[\s\S]*?<\/a>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .replace(/\u200b/g, '')
    .trim()

const clean = (url) => url.replace(/\.html$/, '')

export default createContentLoader(['notes/*.md', 'programmers/*.md'], {
  render: true,
  transform(pages) {
    const base = globalThis.VITEPRESS_CONFIG?.site?.base ?? '/'
    const nodes = []
    const raw = []

    const chapters = pages
      .map((p) => ({
        url: clean(p.url),
        kind: p.url.startsWith('/notes/') ? 'note' : 'problem',
        title: text(p.html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? p.url),
        ...locate(clean(p.url).split('/').pop()),
        html: p.html,
      }))
      .sort((a, b) => a.rank - b.rank || a.title.localeCompare(b.title, 'ko'))

    for (const c of chapters) {
      nodes.push({ id: c.url, title: c.title, page: c.url, kind: c.kind === 'note' ? 'chapter' : 'problem', def: '', part: c.kind === 'note' ? c.part : 0, partTitle: c.partTitle, no: c.no })
      // ## 제목 단위로 자르기. 첫 조각은 제목 위쪽 내용
      const parts = c.html.split(/(?=<h2 )/)
      parts.forEach((part) => {
        const head = part.match(/^<h2 id="([^"]*)"[^>]*>([\s\S]*?)<\/h2>/)
        let from = c.url
        if (head && c.kind === 'note') {
          from = `${c.url}#${decodeURIComponent(head[1])}`
          const def = part.match(/한 줄 정의<\/p>\s*([\s\S]*?)<\/div>/)
          nodes.push({ id: from, title: text(head[2]), page: c.url, kind: 'concept', part: c.part, def: def ? text(def[1]) : '' })
          raw.push([c.url, from, 'in'])
        }
        const body = part.replace(/<a class="header-anchor"[\s\S]*?<\/a>/g, '')
        for (const m of body.matchAll(/<a href="([^"]+)"/g)) {
          let to = decodeURIComponent(m[1])
          if (/^[a-z]+:/i.test(to)) continue
          if (to.startsWith(base)) to = '/' + to.slice(base.length)
          if (to.startsWith('#')) to = c.url + to
          const [page, hash] = to.split('#')
          raw.push([from, clean(page) + (hash ? '#' + hash : ''), 'link'])
        }
      })
    }

    const ids = new Set(nodes.map((n) => n.id))
    const seen = new Set()
    const links = []
    for (let [a, b, type] of raw) {
      if (!ids.has(b)) b = b.split('#')[0] // 개념을 못 찾으면 그 장으로 연결
      if (!ids.has(b) || a === b) continue
      const key = [a, b].sort().join('|')
      if (seen.has(key)) continue
      seen.add(key)
      links.push({ a, b, type })
    }
    return { nodes, links }
  },
})
