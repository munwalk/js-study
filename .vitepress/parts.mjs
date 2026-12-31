// 책의 차례. 장(큰 주제) 안에 절을 [파일 이름, 절 이름] 순서로 적는다.
// 아직 없는 절은 차례에 흐리게 나오고, 노트가 생기면 제자리에 자동으로 채워진다.
export const PARTS = [
  { title: '시작하기', sections: [['javascript', '자바스크립트'], ['setup', '개발 준비'], ['basics', '기본 용어']] },
  { title: '자료와 변수', sections: [['types', '자료형'], ['variable', '상수와 변수'], ['conversion', '자료형 변환']] },
  { title: '조건문', sections: [['if', 'if 조건문'], ['switch', 'switch와 짧은 조건문']] },
  { title: '반복문', sections: [['array', '배열'], ['loop', '반복문']] },
  { title: '함수', sections: [['function', '함수 기본'], ['function-advanced', '함수 고급']] },
  { title: '객체', sections: [['object', '객체 기본'], ['object-method', '자주 쓰는 객체'], ['object-advanced', '객체와 배열 고급']] },
  { title: '화면 다루기', sections: [['dom', '문서 객체'], ['event', '이벤트']] },
  { title: '오류와 예외', sections: [['error', '오류와 예외 처리'], ['error-advanced', '예외 던지기']] },
  { title: '클래스', sections: [['class', '클래스 기본'], ['class-advanced', '클래스 고급']] },
]

// 파일 이름 → 몇 장 몇 절인지. 차례에 없는 파일은 맨 뒤 "그 밖에"로 감
export function locate(name) {
  for (const [i, p] of PARTS.entries()) {
    const j = p.sections.findIndex(([file]) => file === name)
    if (j >= 0) return { part: i + 1, partTitle: p.title, no: `${i + 1}-${j + 1}`, rank: i * 100 + j }
  }
  return { part: 99, partTitle: '그 밖에', no: '', rank: 9900 }
}
