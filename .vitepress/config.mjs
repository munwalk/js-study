import fs from 'node:fs'
import path from 'node:path'
import { withMermaid } from 'vitepress-plugin-mermaid'

// 레포 이름을 바꾸면 아래 REPO도 같이 바꿔야 사이트가 깨지지 않음
const REPO = 'js-study'

// 폴더 안의 md 파일을 읽어서 왼쪽 메뉴를 자동으로 만듦 (메뉴 이름 = 파일의 # 제목)
function menu(dir) {
  return fs
    .readdirSync(path.resolve(dir))
    .filter((f) => f.endsWith('.md'))
    .sort()
    .map((f) => {
      const title = fs.readFileSync(path.resolve(dir, f), 'utf8').match(/^#\s+(.+)$/m)
      const name = f.replace(/\.md$/, '')
      return { text: title ? title[1].trim() : name, link: `/${dir}/${name}` }
    })
}

export default withMermaid({
  lang: 'ko-KR',
  title: 'JS 노트',
  description: '내 말로 정리하는 자바스크립트',
  base: `/${REPO}/`,
  vite: { optimizeDeps: { include: ['mermaid', 'dayjs', '@braintree/sanitize-url'] } }, // 도표 라이브러리용, 건드리지 않기
  srcExclude: ['README.md', 'memo.md', 'memo-backup/**', 'tools/**'],
  themeConfig: {
    sidebar: [
      { text: '문법 노트', items: menu('notes') },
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
