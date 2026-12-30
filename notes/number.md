# 숫자

## Math.floor

::: tip 한 줄 정의
소수점을 버리고 정수만 남긴다
:::

**언제 써?** 나눗셈의 몫을 구할 때

```js
console.log(7 / 2);             // 3.5
console.log(Math.floor(7 / 2)); // 3
```

```mermaid
flowchart LR
  A["7 / 2"] --> B["3.5"] --> C["Math.floor"] --> D["3"]
```

::: warning 헷갈린 것
JS는 `7 / 2`가 3이 아니라 3.5로 나온다
:::

::: details 보충 팁
버림, 반올림, 올림은 이렇게 다르다.

| 함수 | 뜻 | 3.2 | 3.7 |
|---|---|---|---|
| `Math.floor` | 버림 | 3 | 3 |
| `Math.round` | 반올림 | 3 | 4 |
| `Math.ceil` | 올림 | 4 | 4 |
:::

## Number

::: tip 한 줄 정의
글자로 된 숫자를 진짜 숫자로 바꾼다
:::

```js
console.log("4" + "5");                 // "45" (글자끼리 이어 붙음)
console.log(Number("4") + Number("5")); // 9
```
