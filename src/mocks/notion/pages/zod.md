## 定義

### 物件

```ts
import * as z from "zod"

const User = z.object({
  name: z.string().min(1),
  email: z.email(),
  age: z.number().int().positive().optional(),
  role: z.enum(["admin", "user"]).default("user"),
})

type User = z.infer<typeof User>
```

### 字串格式

| Schema | 驗證 |
| --- | --- |
| <code>z.email()</code> | 電子郵件 |
| <code>z.url()</code> | 網址 |
| <code>z.uuid()</code> | UUID |
| <code>z.iso.datetime()</code> | ISO 日期時間 |

<callout icon="💡" color="blue_bg">
v4 起格式驗證移到最上層，<code>z.string().email()</code> 已不建議使用。
</callout>

## 驗證

### 解析

```ts
User.parse(input) // 失敗時拋出錯誤

const result = User.safeParse(input)
if (!result.success) {
  console.log(z.treeifyError(result.error))
}
```

### 額外的 key

| 寫法 | 行為 |
| --- | --- |
| <code>z.object()</code> | 移除 |
| <code>z.strictObject()</code> | 報錯 |
| <code>z.looseObject()</code> | 保留 |

### 自訂規則

```ts
const Password = z
  .string()
  .min(8)
  .refine((v) => /\d/.test(v), "至少要有一個數字")

const Page = z.coerce.number().default(1)
```
