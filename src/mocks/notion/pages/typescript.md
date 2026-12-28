## 基礎型別

### 常用型別

| 型別 | 範例 |
| --- | --- |
| <code>string</code> | <code>"hello"</code> |
| <code>number</code> | <code>42</code> |
| <code>boolean</code> | <code>true</code> |
| <code>string[]</code> | <code>["a", "b"]</code> |
| <code>[string, number]</code> | <code>["age", 18]</code> |
| <code>unknown</code> | 使用前必須先檢查型別 |
| <code>never</code> | 不可能出現的值 |

### type 與 interface

```ts
type User = {
  id: string
  name: string
  email?: string
  readonly createdAt: Date
}

interface Admin extends User {
  permissions: string[]
}
```

- <code>type</code> 可以表示聯集、元組與條件型別
- <code>interface</code> 可以重複宣告並自動合併

### 聯集與字面值

```ts
type Status = "idle" | "loading" | "done"

function setStatus(status: Status) {}

setStatus("loading")
```

### 函式

```ts
function add(a: number, b = 0): number {
  return a + b
}

type Handler = (event: MouseEvent) => void
```

## 型別縮小

### typeof 與 in

```ts
function format(value: string | number) {
  if (typeof value === "string") {
    return value.trim()
  }
  return value.toFixed(2)
}

if ("email" in contact) {
  send(contact.email)
}
```

### 可辨識聯集

用共同的欄位區分每一種情況。

```ts
type Result =
  | { ok: true; data: User }
  | { ok: false; error: string }

function show(result: Result) {
  if (result.ok) return result.data.name
  return result.error
}
```

<callout icon="💡" color="green_bg">
<b>窮盡檢查</b>：在 <code>switch</code> 的 <code>default</code> 把值指定給 <code>never</code>，漏掉任何一種情況就會報錯。

- 新增聯集成員時特別有用
- 搭配 <code>satisfies never</code> 更精簡
</callout>

### 自訂型別守衛

```ts
function isUser(value: unknown): value is User {
  return (
    typeof value === "object" && value !== null && "id" in value
  )
}
```

## 泛型

### 泛型函式

```ts
function first<T>(items: T[]): T | undefined {
  return items[0]
}

const n = first([1, 2, 3]) // number | undefined
```

### 限制條件

```ts
function pick<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key]
}
```

### 工具型別

| 型別 | 作用 |
| --- | --- |
| <code>Partial<T></code> | 全部變成選填 |
| <code>Required<T></code> | 全部變成必填 |
| <code>Pick<T, K></code> | 只留指定欄位 |
| <code>Omit<T, K></code> | 排除指定欄位 |
| <code>Record<K, V></code> | 建立鍵值物件 |
| <code>ReturnType<F></code> | 函式回傳型別 |
| <code>Awaited<P></code> | 解開 Promise |

## 進階

### satisfies

檢查型別，同時保留最精確的推導結果。

```ts
const routes = {
  home: "/",
  about: "/about",
} satisfies Record<string, string>

routes.home // 型別是 string，而且知道有 home
```

### as const

```ts
const roles = ["admin", "editor", "viewer"] as const

type Role = (typeof roles)[number]
// "admin" | "editor" | "viewer"
```

### 映射與條件型別

```ts
type Nullable<T> = { [K in keyof T]: T[K] | null }

type ElementOf<T> = T extends (infer U)[] ? U : never
```

<toggle>
<code>infer</code> 是什麼？

在條件型別中宣告一個待推導的型別變數。上面的例子會把陣列的元素型別取出來放進 <code>U</code>。
</toggle>

### 樣板字面值型別

```ts
type Size = "sm" | "lg"
type Tone = "primary" | "danger"

type Variant = `${Tone}-${Size}`
// "primary-sm" | "primary-lg" | "danger-sm" | "danger-lg"
```

## 專案設定

### tsconfig 建議

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "verbatimModuleSyntax": true,
    "moduleResolution": "bundler"
  }
}
```

### 導入檢查表

- [x] 開啟 <code>strict</code>
- [x] 移除所有 <code>any</code>
- [ ] 開啟 <code>noUncheckedIndexedAccess</code>
- [ ] 在 CI 執行 <code>tsc --noEmit</code>

### 延伸閱讀

![TypeScript 標誌](https://upload.wikimedia.org/wikipedia/commons/4/4c/Typescript_logo_2020.svg)

<bookmark source="https://www.typescriptlang.org/docs/handbook/intro.html">
TypeScript 官方手冊
</bookmark>
