---
order: 8
---

# 출력

## 출력 방법

::: tip 한 줄 정의
결과를 **화면에 보여주기**
:::

| 하고 싶은 것 | 방법 |
|---|---|
| **간단한 표현식** 확인 | 크롬 콘솔에 바로 입력 |
| **경고창** 띄우기 | `alert()` |
| **콘솔**에 남기기 | `console.log()` |

::: details 보충 팁
크롬 콘솔 열기: `F12` → **Console** 탭
:::

**이어지는 개념:** [표현식](/notes/basics#표현식), [alert](/notes/output#alert), [console.log](/notes/output#console-log)

## alert

::: tip 한 줄 정의
브라우저에 **경고창** 띄우기
:::

```js
alert("안녕");
```

::: details 보충 팁
**브라우저 전용** → 노드에서는 안 됨
:::

**이어지는 개념:** [인자](/notes/output#인자), [console.log](/notes/output#console-log)

## console.log

::: tip 한 줄 정의
**콘솔**에 값 보여주기
:::

- `log` → 점 뒤에 있으니까 **메소드**

```js
console.log("안녕");
console.log(10 + 20); // 30
```

**이어지는 개념:** [식별자 종류](/notes/basics#식별자-종류), [인자](/notes/output#인자)

## 인자

::: tip 한 줄 정의
함수 쓸 때 **괄호 안에 넣는 값**
:::

```js
alert("안녕"); // "안녕"이 인자
```

::: details 보충 팁
- **매개변수** = 함수를 만들 때, 그 값을 받으려고 정해둔 이름
- 둘 다 **매개변수**라고 부르는 책도 있음
:::

**이어지는 개념:** [alert](/notes/output#alert), [식별자 종류](/notes/basics#식별자-종류)
