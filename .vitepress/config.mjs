import fs from 'node:fs'
import path from 'node:path'
import { withMermaid } from 'vitepress-plugin-mermaid'
import { locate } from './parts.mjs'

// 레포 이름을 바꾸면 아래 REPO도 같이 바꿔야 사이트가 깨지지 않음
const REPO = 'js-study'

// 제목 주소(#...)를 한글 그대로 만듦. 기본 설정은 한글 자모를 풀어버려서 링크가 안 맞음
const slugify = (str) =>
  str
    .normalize('NFC')
    .replace(/[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/^(\d)/, '_$1')
    .toLowerCase()

function read(dir) {
  return fs
    .readdirSync(path.resolve(dir))
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const src = fs.readFileSync(path.resolve(dir, f), 'utf8').replace(/^(```|~~~)[\s\S]*?^\1/gm, '')
      const name = f.replace(/\.md$/, '')
      return {
        name,
        link: `/${dir}/${name}`,
        title: src.match(/^#\s+(.+)$/m)?.[1].trim() ?? name,
        // 제목 바로 위에 <!-- 묶음 --> 이 있으면 메뉴에서 거기부터 한 칸 띄움
        concepts: [...src.matchAll(/(<!-- 묶음 -->\s*)?^##\s+(.+)$/gm)].map((m) => ({ title: m[2].trim(), gap: Boolean(m[1]) })),
      }
    })
}

// "숫자로 바꾸기: Number" → 왼쪽에 하는 일, 오른쪽에 이름
const safe = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
function label({ title, gap }) {
  const [, what, name] = title.match(/^(.+?):\s+([\w.]+)$/) ?? [null, title]
  return `<span class="concept${gap ? ' gap' : ''}"><span>${safe(what)}</span>${name ? `<code>${safe(name)}</code>` : ''}</span>`
}

// 왼쪽 차례: 장 → 절 → 개념. 순서는 parts.mjs, 이름은 노트의 제목에서 가져옴
function book() {
  const parts = new Map()
  const notes = read('notes').map((n) => ({ ...n, ...locate(n.name) }))
  notes.sort((x, y) => x.rank - y.rank || x.title.localeCompare(y.title, 'ko'))
  for (const n of notes) {
    if (!parts.has(n.part)) {
      parts.set(n.part, { text: n.part === 99 ? n.partTitle : `${n.part}장. ${n.partTitle}`, collapsed: false, items: [] })
    }
    parts.get(n.part).items.push({
      text: n.no ? `${n.no}. ${n.title}` : n.title,
      link: n.link,
      collapsed: true,
      items: n.concepts.map((c) => ({ text: label(c), link: `${n.link}#${slugify(c.title)}` })),
    })
  }
  return [...parts.values()]
}

// 미리 보기 중에 노트 파일이 생기거나 지워지거나 제목이 바뀌면 왼쪽 메뉴도 새로 만듦
const NOTE = /[\\/](notes|programmers)[\\/][^\\/]+\.md$/
const headings = () =>
  JSON.stringify(['notes', 'programmers'].map((d) => read(d).map((n) => [n.name, n.title, n.concepts])))
const refreshMenu = {
  name: 'refresh-menu',
  configureServer(server) {
    let last = headings()
    let timer
    const onFile = (file) => {
      if (!NOTE.test(file)) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        const now = headings()
        if (now === last) return
        last = now
        const t = new Date()
        fs.utimesSync(path.resolve('.vitepress/config.mjs'), t, t)
      }, 300)
    }
    for (const e of ['add', 'unlink', 'change']) server.watcher.on(e, onFile)
  },
}

// "이어지는 개념" 줄은 화면에 안 보이게 함. 링크는 개념 지도를 그리는 데 쓰니까 노트에서 지우지 않기
function hideLinks(md) {
  md.core.ruler.push('hide-links', (state) => {
    state.tokens.forEach((t, i) => {
      if (t.type === 'inline' && t.content.startsWith('**이어지는 개념') && state.tokens[i - 1]?.type === 'paragraph_open') {
        state.tokens[i - 1].attrJoin('class', 'map-links')
      }
    })
  })
}

// ::: info 모양 상자: 내가 바꿔 쓸 자리(한글)만 초록색으로 표시
function shapeBox(md) {
  md.core.ruler.push('shape-box', (state) => {
    let inside = false
    for (const t of state.tokens) {
      if (t.type === 'container_info_open') inside = true
      else if (t.type === 'container_info_close') inside = false
      else if (inside && t.type === 'fence') {
        const code = safe(t.content.trimEnd()).replace(/[가-힣]+(?: [가-힣]+)*/g, '<span class="slot">$&</span>')
        t.type = 'html_block'
        t.content = `<pre class="shape" v-pre><code>${code}</code></pre>\n`
      }
    }
  })
}

// 소제목(###) 아래 내용을 <div class="sub">로 묶어서 한 단계 더 들여씀
function indentSub(md) {
  md.core.ruler.push('indent-sub', (state) => {
    const div = (html) => Object.assign(new state.Token('html_block', '', 0), { content: html + '\n' })
    const out = []
    let open = false
    for (const t of state.tokens) {
      if (open && t.level === 0 && t.type === 'heading_open') {
        out.push(div('</div>'))
        open = false
      }
      out.push(t)
      if (t.level === 0 && t.type === 'heading_close' && t.tag === 'h3') {
        out.push(div('<div class="sub">'))
        open = true
      }
    }
    if (open) out.push(div('</div>'))
    state.tokens = out
  })
}

export default withMermaid({
  lang: 'ko-KR',
  title: 'JS 노트',
  description: '내 말로 정리하는 자바스크립트',
  base: `/${REPO}/`,
  vite: { plugins: [refreshMenu], server: { port: 5180, strictPort: true }, optimizeDeps: { include: ['mermaid', 'dayjs', '@braintree/sanitize-url'] } }, // 도표 라이브러리용, 건드리지 않기
  ignoreDeadLinks: true, // 아직 없는 노트로 건 링크 때문에 배포가 멈추지 않게
  markdown: { anchor: { slugify }, config: (md) => { hideLinks(md); shapeBox(md); indentSub(md) } },
  srcExclude: ['README.md', 'memo.md', 'memo-backup/**', 'memo-images/**', 'tools/**'],
  themeConfig: {
    nav: [
      { text: '차례', link: '/' },
      { text: '찾아보기', link: '/dictionary' },
      { text: '개념 지도', link: '/graph' },
    ],
    sidebar: [
      { text: '둘러보기', items: [
        { text: '찾아보기', link: '/dictionary' },
        { text: '개념 지도', link: '/graph' },
      ] },
      ...book(),
      { text: '문제 풀이', items: read('programmers').map((p) => ({ text: p.title, link: p.link })) },
    ],
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '검색' },
          modal: { noResultsText: '결과 없음:' },
        },
      },
    },
    aside: false, // 개념 목록은 왼쪽 차례에만 보여줌
    outline: false,
    docFooter: { prev: '이전', next: '다음' },
    darkModeSwitchLabel: '다크모드',
    sidebarMenuLabel: '메뉴',
    returnToTopLabel: '맨 위로',
  },
})
