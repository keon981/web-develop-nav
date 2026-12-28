## 路由

### 檔案慣例

| 檔案 | 用途 |
| --- | --- |
| <code>page.tsx</code> | 頁面 |
| <code>layout.tsx</code> | 共用版面 |
| <code>loading.tsx</code> | 載入中畫面 |
| <code>error.tsx</code> | 錯誤畫面 |
| <code>not-found.tsx</code> | 404 |
| <code>route.ts</code> | API 端點 |

### 動態路由

<code>params</code> 是 Promise，需要 <code>await</code>。

```ts
// app/posts/[id]/page.tsx
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <Post id={id} />
}
```

## 資料

### 快取

```ts
import { cacheLife, cacheTag } from "next/cache"

async function getPosts() {
  "use cache"
  cacheTag("posts")
  cacheLife("hours")
  return db.posts.findMany()
}
```

### Server Action

```ts
"use server"

import { updateTag } from "next/cache"

export async function createPost(formData: FormData) {
  await db.posts.create({ title: String(formData.get("title")) })
  updateTag("posts")
}
```

### 更新快取的方式

| 函式 | 時機 |
| --- | --- |
| <code>updateTag</code> | 立刻看到自己的修改，只能用在 Server Action |
| <code>revalidateTag</code> | 先給舊資料，背景更新 |
| <code>revalidatePath</code> | 依網址更新 |
| <code>refresh</code> | 只重新取得目前頁面，不動快取 |
