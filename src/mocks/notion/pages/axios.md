## 請求

### 基本用法

```ts
import axios from "axios"

const { data } = await axios.get("/users", {
  params: { page: 1 },
})

await axios.post("/users", { name: "小安" })
```

### 建立實例

```ts
const api = axios.create({
  baseURL: "https://api.example.com",
  timeout: 10_000,
})
```

### 取消請求

```ts
const controller = new AbortController()

api.get("/search", { signal: controller.signal })
controller.abort()
```

## 處理

### 攔截器

```ts
api.interceptors.request.use((config) => {
  config.headers.set("Authorization", `Bearer ${getToken()}`)
  return config
})
```

### 錯誤

```ts
try {
  await api.get("/me")
} catch (error) {
  if (axios.isAxiosError(error)) {
    console.log(error.response?.status)
  }
}
```

<callout icon="⚠️" color="orange_bg">
與 <code>fetch</code> 不同，狀態碼不在 2xx 時會直接拋出錯誤。
</callout>
