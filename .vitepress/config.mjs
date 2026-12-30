import fs from 'node:fs'
import path from 'node:path'
import { withMermaid } from 'vitepress-plugin-mermaid'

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

// 폴더 안의 md 파일을 읽어서 차례를 자동으로 만듦
// 메뉴 이름 = 파일의 # 제목, 순서 = 파일 맨 위의 order 번호
function menu(dir, numbered = false) {
  return fs
    .readdirSync(path.resolve(dir))
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const src = fs.readFileSync(path.resolve(dir, f), 'utf8')
      const title = src.match(/^#\s+(.+)$/m)
      const order = src.match(/^---\r?\n[\s\S]*?^order:\s*(\d+)/m)
      const name = f.replace(/\.md$/, '')
      return {
        text: title ? title[1].trim() : name,
        order: order ? Number(order[1]) : 999,
        link: `/${dir}/${name}`,
      }
    })
    .sort((x, y) => x.order - y.order || x.text.localeCompare(y.text, 'ko'))
    .map((n, i) => ({ text: numbered ? `${i + 1}장. ${n.text}` : n.text, link: n.link }))
}

// 미리 보기 중에 노트 파일이 생기거나 지워지면 왼쪽 메뉴도 새로 만듦
const refreshMenu = {
  name: 'refresh-menu',
  configureServer(server) {
    const onFile = (file) => {
      if (!/[\\/](notes|programmers)[\\/][^\\/]+\.md$/.test(file)) return
      const now = new Date()
      fs.utimesSync(path.resolve('.vitepress/config.mjs'), now, now)
    }
    server.watcher.on('add', onFile).on('unlink', onFile)
  },
}

export default withMermaid({
  lang: 'ko-KR',
  title: 'JS 노트',
  description: '내 말로 정리하는 자바스크립트',
  base: `/${REPO}/`,
  vite: { plugins: [refreshMenu], server: { port: 5180, strictPort: true }, optimizeDeps: { include: ['mermaid', 'dayjs', '@braintree/sanitize-url'] } }, // 도표 라이브러리용, 건드리지 않기
  ignoreDeadLinks: true, // 아직 없는 노트로 건 링크 때문에 배포가 멈추지 않게
  markdown: { anchor: { slugify } },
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
      { text: '차례', items: menu('notes', true) },
      { text: '문제 풀이', items: menu('programmers') },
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
    outline: { label: '이 페이지', level: [2, 3] },
    docFooter: { prev: '이전', next: '다음' },
    darkModeSwitchLabel: '다크모드',
    sidebarMenuLabel: '메뉴',
    returnToTopLabel: '맨 위로',
  },
})
