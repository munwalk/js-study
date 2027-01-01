# 자료형 변환

## 글자 입력받기: prompt

::: tip 한 줄 정의
사용자에게 **글자** 입력받기
:::

::: info 모양
```js
prompt(메시지, 기본 입력값)
```
:::

- 입력한 글자를 **리턴**함 → 변수에 저장해서 사용
- **리턴** = 함수가 실행된 후 값을 남기는 것

```js
const input = prompt("이름이 뭐야?", "홍길동");
alert(input); // 입력한 글자가 나옴
```

::: details 보충 팁
- 숫자를 입력해도 **문자열**로 들어옴 → 계산하려면 `Number()`로 바꾸기
- **브라우저 전용** → 노드에서는 안 됨
:::

**이어지는 개념:** [confirm](/notes/conversion#확인-취소-입력받기-confirm), [Number](/notes/conversion#숫자로-바꾸기-number), [alert](/notes/basics#경고창-띄우기-alert), [입력받아 계산하기](/notes/conversion#입력받아-계산하기), [매개변수와 리턴값](/notes/function#값-넣고-결과-받기-매개변수와-리턴값)

## 확인/취소 입력받기: confirm

::: tip 한 줄 정의
**확인 / 취소** 물어보는 창
:::

::: info 모양
```js
confirm(메시지)
```
:::

| 누른 버튼 | 리턴 |
|---|---|
| **확인** | `true` |
| **취소** | `false` |

```js
const input = confirm("계속할까?");
alert(input); // true 또는 false
```

**이어지는 개념:** [prompt](/notes/conversion#글자-입력받기-prompt), [불](/notes/types#불), [반복문 끝내기](/notes/loop#반복문-끝내기-break)

<!-- 묶음 -->

## 숫자로 바꾸기: Number

::: tip 한 줄 정의
다른 자료를 **숫자로** 바꾸기
:::

| 바꿀 자료 | 결과 |
|---|---|
| **숫자 모양** 문자열 `"273"` | `273` |
| **다른 문자**가 섞인 문자열 `"273원"` | `NaN` |
| **참** `true` | `1` |
| **거짓** `false` | `0` |

```js
Number("273") + 1 // 274
"273" + 1         // "2731" (안 바꾸면 이어 붙음)
```

**이어지는 개념:** [NaN](/notes/conversion#숫자로-바꾸기-실패-nan), [연산자로 숫자 만들기](/notes/conversion#연산자로-숫자-만들기), [prompt](/notes/conversion#글자-입력받기-prompt), [입력받아 계산하기](/notes/conversion#입력받아-계산하기)

## 숫자로 바꾸기 실패: NaN

::: tip 한 줄 정의
숫자로 바꾸기 **실패**
:::

- `Not a Number`의 줄임말
- 근데 자료형은 **number**

```js
Number("안녕") // NaN
typeof(NaN)    // "number"
```

::: details 보충 팁
`NaN === NaN`은 **`false`** → 검사할 때는 `isNaN()` 쓰기
:::

**이어지는 개념:** [Number](/notes/conversion#숫자로-바꾸기-number), [숫자](/notes/types#숫자), [typeof](/notes/types#자료형-확인하기-typeof)

## 연산자로 숫자 만들기

::: tip 한 줄 정의
`-`, `*`, `/`로 **숫자 만들기**
:::

- `Number()` **없이도** 바뀜
- 값이 그대로인 계산 하기 → **0 빼기**, 1 곱하기, 1로 나누기

```js
"15" - 0  // 15
"15" * 1  // 15
true - 0  // 1
```

::: details 보충 팁
`+`는 X → 문자열이 있으면 **이어 붙이기**가 됨
:::

**이어지는 개념:** [Number](/notes/conversion#숫자로-바꾸기-number), [문자열 연결 연산자](/notes/types#문자열-연결-연산자), [연산자로 문자열 만들기](/notes/conversion#연산자로-문자열-만들기)

<!-- 묶음 -->

## 문자열로 바꾸기: String

::: tip 한 줄 정의
다른 자료를 **문자열로** 바꾸기
:::

::: info 모양
```js
String(자료)
```
:::

- 보이는 **그대로** 따옴표만 붙는 느낌

```js
String(3.14)  // "3.14"
String(true)  // "true"
String(false) // "false"
```

**이어지는 개념:** [연산자로 문자열 만들기](/notes/conversion#연산자로-문자열-만들기), [문자열](/notes/types#문자열), [Number](/notes/conversion#숫자로-바꾸기-number)

## 연산자로 문자열 만들기

::: tip 한 줄 정의
`+ ""`로 **문자열 만들기**
:::

- `String()` **없이도** 바뀜
- **빈 문자열**(`""`)을 이어 붙이기 → 내용은 그대로, 자료형만 바뀜

```js
100 + ""  // "100"
true + "" // "true"
```

**이어지는 개념:** [String](/notes/conversion#문자열로-바꾸기-string), [문자열 연결 연산자](/notes/types#문자열-연결-연산자), [연산자로 숫자 만들기](/notes/conversion#연산자로-숫자-만들기)

<!-- 묶음 -->

## 불로 바꾸기: Boolean

::: tip 한 줄 정의
다른 자료를 **불로** 바꾸기
:::

::: info 모양
```js
Boolean(자료)
```
:::

- **대부분** `true`가 됨

```js
Boolean("안녕") // true
Boolean(273)    // true
Boolean(0)      // false
```

**이어지는 개념:** [false가 되는 5가지 값](/notes/conversion#false가-되는-5가지-값), [연산자로 불 만들기](/notes/conversion#연산자로-불-만들기), [불](/notes/types#불)

## false가 되는 5가지 값

::: tip 한 줄 정의
**이 5개만** `false`, 나머지는 거의 다 `true`
:::

| 값 | 뜻 |
|---|---|
| `0` | 숫자 **0** |
| `NaN` | 숫자로 바꾸기 **실패** |
| `""` | **빈** 문자열 |
| `null` | **일부러** 비워둔 값 |
| `undefined` | 값이 **없음** |

**따옴표**가 있으면 내용이 있는 문자열 → `true`

```js
Boolean("0")     // true
Boolean("false") // true
Boolean("")      // false
```

**이어지는 개념:** [불로 바꾸기](/notes/conversion#불로-바꾸기-boolean), [NaN](/notes/conversion#숫자로-바꾸기-실패-nan), [undefined](/notes/variable#값이-없음-undefined)

## 연산자로 불 만들기

::: tip 한 줄 정의
`!!`로 **불 만들기**
:::

- `!`는 **뒤집기** → 뒤집으려고 먼저 **불로 바꿈**
- 한 번 → 불이 되지만 **반대**로 나옴
- 두 번 → 다시 뒤집어서 **제대로** 나옴

| 값 | 불로 바꾸면 | `!` 한 번 | `!!` 두 번 |
|---|---|---|---|
| `100` | `true` | `false` | **`true`** |
| `0` | `false` | `true` | **`false`** |
| `"안녕"` | `true` | `false` | **`true`** |
| `""` | `false` | `true` | **`false`** |

→ `!!값`은 `Boolean(값)`과 **같은 결과**

**이어지는 개념:** [불로 바꾸기](/notes/conversion#불로-바꾸기-boolean), [false가 되는 5가지 값](/notes/conversion#false가-되는-5가지-값), [논리 부정 연산자](/notes/types#논리-부정-연산자)

<!-- 묶음 -->

## 입력받아 계산하기

::: tip 한 줄 정의
**입력 → 숫자로 → 계산 → 출력**
:::

```mermaid
flowchart LR
  A["prompt()"] --> B["Number()"] --> C["계산"] --> D["출력"]
```

### cm를 inch로 바꾸기

```js
const cm = Number(prompt("몇 cm?"));
const inch = cm * 0.393701; // 1cm = 0.393701inch
alert(`${cm}cm = ${inch}inch`); // 24 입력 → 24cm = 9.448824inch
```

### 원의 넓이와 둘레

```js
const r = Number(prompt("반지름은?"));
console.log(`넓이: ${3.14 * r * r}`); // 4 입력 → 넓이: 50.24
console.log(`둘레: ${2 * 3.14 * r}`); // 4 입력 → 둘레: 25.12
```

::: details 보충 팁
- `Number()` 빼먹으면 **더하기**에서 틀림 → `"4" + 1`은 `"41"`
- **크롬 콘솔**(`F12`)에서 실행하기
:::

**이어지는 개념:** [prompt](/notes/conversion#글자-입력받기-prompt), [Number](/notes/conversion#숫자로-바꾸기-number), [템플릿 문자열](/notes/types#템플릿-문자열)
