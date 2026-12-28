## 語法

### 字元

| 樣式 | 符合 |
| --- | --- |
| <code>.</code> | 換行以外的任何字元 |
| <code>\d</code> | 數字 |
| <code>\w</code> | 英數字與底線 |
| <code>\s</code> | 空白 |
| <code>[abc]</code> | a、b 或 c |
| <code>[^abc]</code> | a、b、c 以外 |

### 數量

| 樣式 | 次數 |
| --- | --- |
| <code>*</code> | 0 次以上 |
| <code>+</code> | 1 次以上 |
| <code>?</code> | 0 或 1 次 |
| <code>{2,4}</code> | 2 到 4 次 |
| <code>+?</code> | 1 次以上，越少越好 |

### 位置與群組

| 樣式 | 作用 |
| --- | --- |
| <code>^</code> <code>$</code> | 開頭與結尾 |
| <code>\b</code> | 單字邊界 |
| <code>(abc)</code> | 擷取群組 |
| <code>(?<year>\d{4})</code> | 具名群組 |
| <code>a\|b</code> | a 或 b |
| <code>(?=abc)</code> | 後面接著 abc |

## JavaScript

### 常用方法

```javascript
/^\d+$/.test("123") // true

"a-b-c".replaceAll(/-/g, "_") // "a_b_c"

const { groups } = "2026-12".match(/(?<year>\d{4})-(?<month>\d{2})/)
groups.year // "2026"
```

### 旗標

| 旗標 | 作用 |
| --- | --- |
| <code>g</code> | 找出全部 |
| <code>i</code> | 不分大小寫 |
| <code>m</code> | 多行模式 |
| <code>u</code> | 完整支援 Unicode |

<callout icon="⚠️" color="orange_bg">
<code>replaceAll</code> 與 <code>matchAll</code> 一定要加 <code>g</code>，否則會報錯。
</callout>
