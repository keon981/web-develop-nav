## 入門

### 建立服務

```ts
import { serve } from "@hono/node-server"
import { Hono } from "hono"

const app = new Hono()

app.get("/", (c) => c.text("Hello"))

serve(app)
```

### 讀取請求

| 方法 | 來源 |
| --- | --- |
| <code>c.req.param("id")</code> | 路徑參數 |
| <code>c.req.query("page")</code> | 查詢字串 |
| <code>c.req.header("Authorization")</code> | 標頭 |
| <code>await c.req.json()</code> | JSON 內容 |

### 回應

```ts
app.get("/users/:id", (c) => {
  const id = c.req.param("id")
  return c.json({ id }, 200)
})
```

## 中介層

### 內建中介層

```ts
import { cors } from "hono/cors"
import { logger } from "hono/logger"

app.use(logger())
app.use("/api/*", cors())
```

<callout icon="⚠️" color="red_bg">
中介層要寫在路由之前，否則不會套用。
</callout>

### 驗證輸入

```ts
import { zValidator } from "@hono/zod-validator"
import * as z from "zod"

app.get(
  "/search",
  zValidator("query", z.object({ q: z.string() })),
  (c) => c.json({ q: c.req.valid("query").q })
)
```
