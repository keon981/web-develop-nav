## HTTP 狀態碼

### 2xx 成功

| 狀態碼 | 意義 |
| --- | --- |
| <code>200</code> | 成功 |
| <code>201</code> | 已建立 |
| <code>204</code> | 成功，沒有內容 |

### 3xx 重新導向

| 狀態碼 | 意義 |
| --- | --- |
| <code>301</code> | 永久移動 |
| <code>302</code> | 暫時移動 |
| <code>304</code> | 沒有變更，使用快取 |
| <code>308</code> | 永久移動，保留請求方法 |

### 4xx 用戶端錯誤

| 狀態碼 | 意義 |
| --- | --- |
| <code>400</code> | 請求格式錯誤 |
| <code>401</code> | 尚未登入 |
| <code>403</code> | 沒有權限 |
| <code>404</code> | 找不到 |
| <code>409</code> | 狀態衝突 |
| <code>422</code> | 內容無法處理 |
| <code>429</code> | 請求太頻繁 |

### 5xx 伺服器錯誤

| 狀態碼 | 意義 |
| --- | --- |
| <code>500</code> | 內部錯誤 |
| <code>502</code> | 上游回應無效 |
| <code>503</code> | 暫時無法服務 |
| <code>504</code> | 上游逾時 |

## 快取

### Cache-Control

| 指令 | 作用 |
| --- | --- |
| <code>max-age=60</code> | 60 秒內直接使用 |
| <code>no-cache</code> | 每次都要先驗證 |
| <code>no-store</code> | 完全不儲存 |
| <code>immutable</code> | 有效期內不會變 |

<callout icon="💡" color="blue_bg">
<code>no-cache</code> 仍會儲存，只是使用前要驗證；真的不想留下請用 <code>no-store</code>。
</callout>
