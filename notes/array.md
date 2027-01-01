# 배열

## 여러 자료 묶기: 배열

::: tip 한 줄 정의
여러 자료를 **하나로 묶은** 자료
:::

| | 변수 | 배열 |
|---|---|---|
| **담는 자료** | 1개 | 여러 개 |
| **점수 3개 담기** | 변수 3개 필요 | 배열 **1개**면 됨 |

**이어지는 개념:** [배열 만들기](/notes/array#배열-만들기), [변수](/notes/variable#변수), [자료와 자료형](/notes/types#자료와-자료형)

## 배열 만들기

::: tip 한 줄 정의
**대괄호** `[ ]` 안에 자료 넣기
:::

::: info 모양
```js
[요소, 요소, 요소]
```
:::

- **요소** = 배열 안에 든 자료 하나하나
- **어떤 자료형**이든 요소로 넣을 수 있음
- 배열 이름은 보통 **복수형** → `number` 말고 `numbers`

```js
const scores = [90, 75, 100];
const mixed = ["안녕", 273, true]; // 섞어도 됨
```

**이어지는 개념:** [여러 자료 묶기](/notes/array#여러-자료-묶기-배열), [요소 하나 꺼내기](/notes/array#요소-하나-꺼내기-인덱스), [이름 짓기](/notes/basics#이름-짓기)

## 요소 하나 꺼내기: 인덱스

::: tip 한 줄 정의
**번호**로 요소 꺼내기
:::

::: info 모양
```js
배열[인덱스]
```
:::

- 인덱스는 **0부터** 셈
- 대괄호 안에 **계산식**도 됨

```js
const scores = [90, 75, 100];
scores[0]     // 90
scores[1 + 1] // 100
```

| 단계 | `scores[1 + 1]` |
|---|---|
| **1. 계산** | `scores[2]` |
| **2. 꺼내기** | `100` (세 번째 요소) |

::: details 보충 팁
없는 번호를 꺼내면 → 오류 X, **`undefined`**
:::

**이어지는 개념:** [배열 만들기](/notes/array#배열-만들기), [문자 선택 연산자](/notes/types#문자-선택-연산자), [표현식](/notes/basics#표현식)

## 요소 개수 세기: length

::: tip 한 줄 정의
`.length` → 요소가 **몇 개**인지
:::

::: info 모양
```js
배열.length
```
:::

- **반복 횟수**로 자주 씀 → [배열 끝까지 반복하기](/notes/loop#배열-끝까지-반복하기-for와-length)

```js
const scores = [90, 75, 100];
scores.length // 3
```

::: details 보충 팁
인덱스는 0부터 → **마지막 요소**는 `배열[배열.length - 1]`
:::

**이어지는 개념:** [요소 하나 꺼내기](/notes/array#요소-하나-꺼내기-인덱스), [맨 뒤에 요소 추가하기](/notes/array#맨-뒤에-요소-추가하기-push), [문자열 길이](/notes/types#문자열-길이)

## 배열인지 확인하기: Array.isArray

::: tip 한 줄 정의
배열이면 **`true`**, 아니면 `false`
:::

::: info 모양
```js
Array.isArray(자료)
```
:::

- `typeof`로는 배열인지 **정확히 모름** → 배열도 `"object"`(객체)로 나옴

```js
typeof([1, 2])        // "object"
Array.isArray([1, 2]) // true
Array.isArray(273)    // false
```

::: details 보충 팁
일반 객체나 `null`도 `typeof` 결과가 **`"object"`** → 그래서 구분이 안 됨
:::

**이어지는 개념:** [자료형 확인하기](/notes/types#자료형-확인하기-typeof), [여러 자료 묶기](/notes/array#여러-자료-묶기-배열), [배열과 숫자 둘 다 받는 함수 만들기](/notes/function#배열과-숫자-둘-다-받는-함수-만들기)

<!-- 묶음 -->

## 맨 뒤에 요소 추가하기: push

::: tip 한 줄 정의
배열 **맨 뒤**에 요소 넣기
:::

::: info 모양
```js
배열.push(요소)
```
:::

```js
const fruits = ["사과", "배"];
fruits.push("귤");
console.log(fruits); // ["사과", "배", "귤"]
```

### 인덱스로 추가하기

::: info 모양
```js
배열[배열.length] = 요소
```
:::

```js
const fruits = ["사과", "배"];
fruits[fruits.length] = "귤"; // ["사과", "배", "귤"]
```

| 단계 | `fruits[fruits.length] = "귤"` |
|---|---|
| **1. 개수 세기** | `fruits[2] = "귤"` |
| **2. 넣기** | 0, 1번 다음 **빈자리**인 2번에 들어감 |

::: details 보충 팁
`const`로 만든 배열도 **요소**는 추가, 제거 가능
:::

**이어지는 개념:** [요소 개수 세기](/notes/array#요소-개수-세기-length), [중간에 요소 넣기](/notes/array#중간에-요소-넣기-splice), [상수](/notes/variable#상수)

## 번호로 요소 제거하기: splice

::: tip 한 줄 정의
**잘라내고** 다시 붙이기
:::

::: info 모양
```js
배열.splice(인덱스, 제거할 개수)
```
:::

- `splice` = **접합** → 일부를 빼고 남은 걸 이어 붙임

```js
const fruits = ["사과", "배", "귤", "감"];
fruits.splice(1, 2); // 1번부터 2개 제거
console.log(fruits); // ["사과", "감"]
```

::: details 보충 팁
개수를 안 쓰면 → 그 번호부터 **끝까지** 제거됨
:::

**이어지는 개념:** [요소 하나 꺼내기](/notes/array#요소-하나-꺼내기-인덱스), [중간에 요소 넣기](/notes/array#중간에-요소-넣기-splice), [값으로 요소 제거하기](/notes/array#값으로-요소-제거하기-indexof와-splice)

## 중간에 요소 넣기: splice

::: tip 한 줄 정의
원하는 자리에 요소 **끼워 넣기**
:::

::: info 모양
```js
배열.splice(인덱스, 0, 요소)
```
:::

- 제거할 개수가 **0** → 빼는 것 없이 넣기만 함

```js
const fruits = ["사과", "귤"];
fruits.splice(1, 0, "배");
console.log(fruits); // ["사과", "배", "귤"]
```

::: details 보충 팁
개수를 `1`로 쓰면 → 하나 빼고 그 자리에 넣기 = **바꾸기**
:::

**이어지는 개념:** [번호로 요소 제거하기](/notes/array#번호로-요소-제거하기-splice), [맨 뒤에 요소 추가하기](/notes/array#맨-뒤에-요소-추가하기-push), [파괴와 비파괴](/notes/array#원본이-바뀌는지-구분하기-파괴와-비파괴)

<!-- 묶음 -->

## 요소 위치 찾기: indexOf

::: tip 한 줄 정의
값이 **몇 번**에 있는지 찾기
:::

::: info 모양
```js
배열.indexOf(요소)
```
:::

| 배열 안에 | 리턴 |
|---|---|
| **있음** | 그 요소의 인덱스 |
| **없음** | **`-1`** |

```js
const fruits = ["사과", "배", "귤"];
fruits.indexOf("배")   // 1
fruits.indexOf("수박") // -1
```

::: details 보충 팁
같은 값이 여러 개면 → **맨 앞** 번호만 나옴
:::

**이어지는 개념:** [값으로 요소 제거하기](/notes/array#값으로-요소-제거하기-indexof와-splice), [요소 하나 꺼내기](/notes/array#요소-하나-꺼내기-인덱스), [문자열에서 위치 찾기](/notes/types#문자열에서-위치-찾기-indexof)

## 값으로 요소 제거하기: indexOf와 splice

::: tip 한 줄 정의
**위치 찾기 → 제거하기**
:::

- 같은 값이 여러 개여도 **하나만** 제거됨 → 전부 빼려면 [filter](/notes/array#같은-값-모두-제거하기-filter)

```js
const fruits = ["사과", "배", "귤"];
const index = fruits.indexOf("배");
fruits.splice(index, 1);
console.log(fruits); // ["사과", "귤"]
```

| 단계 | 코드 | 결과 |
|---|---|---|
| **1. 찾기** | `fruits.indexOf("배")` | `1` |
| **2. 제거** | `fruits.splice(1, 1)` | `["사과", "귤"]` |

::: details 보충 팁
없는 값이면 `splice(-1, 1)` → **맨 뒤 요소**가 지워짐. `-1`인지 먼저 검사하기
:::

**이어지는 개념:** [요소 위치 찾기](/notes/array#요소-위치-찾기-indexof), [번호로 요소 제거하기](/notes/array#번호로-요소-제거하기-splice), [참일 때만 실행하기](/notes/if#참일-때만-실행하기-if)

## 같은 값 모두 제거하기: filter

::: tip 한 줄 정의
조건에 맞는 요소만 **남기기**
:::

::: info 모양
```js
배열.filter((요소) => 남길 조건)
```
:::

- [while 반복문](/notes/loop#조건이-참인-동안-반복하기-while)으로도 되지만 보통 `filter`를 씀

```js
const fruits = ["사과", "귤", "배", "귤"];
const result = fruits.filter((item) => item !== "귤");
console.log(result); // ["사과", "배"]
```

| 요소 | `item !== "귤"` | 결과 |
|---|---|---|
| `"사과"` | `true` | **남김** |
| `"귤"` | `false` | 뺌 |
| `"배"` | `true` | **남김** |
| `"귤"` | `false` | 뺌 |

::: details 보충 팁
`(item) => ...`는 **화살표 함수**. 지금은 모양만 봐두기
:::

**이어지는 개념:** [값으로 요소 제거하기](/notes/array#값으로-요소-제거하기-indexof와-splice), [파괴와 비파괴](/notes/array#원본이-바뀌는지-구분하기-파괴와-비파괴), [비교 연산자](/notes/types#비교-연산자)

## 원본이 바뀌는지 구분하기: 파괴와 비파괴

::: tip 한 줄 정의
처리한 뒤 **원본**이 바뀌는지 여부
:::

| | 비파괴적 처리 | 파괴적 처리 |
|---|---|---|
| **원본** | 그대로 | 바뀜 |

- 요즘 언어와 라이브러리는 **대부분 비파괴적** → 메모리가 넉넉해서 원본 자료를 보호함

```js
const a = ["사과", "귤"];
a.filter((item) => item !== "귤");
console.log(a); // ["사과", "귤"] (그대로 → 비파괴)
a.push("배");
console.log(a); // ["사과", "귤", "배"] (바뀜 → 파괴)
```

::: details 보충 팁
- **파괴**: `push`, `splice`
- **비파괴**: `filter`, `indexOf` → 결과를 쓰려면 변수나 상수에 저장하기
:::

**이어지는 개념:** [맨 뒤에 요소 추가하기](/notes/array#맨-뒤에-요소-추가하기-push), [번호로 요소 제거하기](/notes/array#번호로-요소-제거하기-splice), [같은 값 모두 제거하기](/notes/array#같은-값-모두-제거하기-filter)
