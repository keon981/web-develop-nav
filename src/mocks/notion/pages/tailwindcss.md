## 版面

### Flexbox

| 類別 | CSS |
| --- | --- |
| <code>flex</code> | <code>display: flex</code> |
| <code>flex-col</code> | <code>flex-direction: column</code> |
| <code>items-center</code> | <code>align-items: center</code> |
| <code>justify-between</code> | <code>justify-content: space-between</code> |
| <code>flex-1</code> | <code>flex: 1</code> |
| <code>shrink-0</code> | <code>flex-shrink: 0</code> |

### Grid

```html
<div class="grid grid-cols-3 gap-4">
  <div class="col-span-2">主要內容</div>
  <aside>側邊欄</aside>
</div>
```

| 類別 | 作用 |
| --- | --- |
| <code>grid-cols-3</code> | 三等分欄位 |
| <code>col-span-2</code> | 佔兩欄 |
| <code>place-items-center</code> | 水平與垂直置中 |

### 間距

1 單位等於 <code>0.25rem</code>，任何數字都可以用。

| 類別 | 大小 |
| --- | --- |
| <code>p-4</code> | 內距 1rem |
| <code>px-4</code> | 左右內距 1rem |
| <code>mt-2</code> | 上外距 0.5rem |
| <code>-mt-2</code> | 負的上外距 |
| <code>gap-6</code> | 子元素間距 1.5rem |

### 寬高

| 類別 | 作用 |
| --- | --- |
| <code>w-full</code> | 寬度 100% |
| <code>size-10</code> | 寬高都是 2.5rem |
| <code>max-w-prose</code> | 適合閱讀的行長 |
| <code>min-h-svh</code> | 至少一個可視高度 |
| <code>w-[137px]</code> | 任意值 |

## 樣式

### 文字

| 類別 | 作用 |
| --- | --- |
| <code>text-sm</code> | 0.875rem |
| <code>font-medium</code> | 字重 500 |
| <code>leading-relaxed</code> | 行高 1.625 |
| <code>truncate</code> | 單行截斷加刪節號 |
| <code>line-clamp-2</code> | 最多兩行 |
| <code>text-balance</code> | 標題自動平均換行 |

### 顏色與透明度

```html
<p class="text-slate-600">灰色文字</p>
<div class="bg-sky-500/20">20% 透明度</div>
<div class="bg-linear-to-r from-sky-500 to-indigo-500"></div>
```

<callout icon="⚠️" color="orange_bg">
v4 的漸層改名為 <code>bg-linear-*</code>，不再是 <code>bg-gradient-*</code>。
</callout>

### 邊框與陰影

| 類別 | 作用 |
| --- | --- |
| <code>rounded-lg</code> | 圓角 |
| <code>border</code> | 1px 邊框 |
| <code>ring-2</code> | 外框（不影響版面） |
| <code>shadow-md</code> | 陰影 |
| <code>divide-y</code> | 子元素之間加分隔線 |

## 變體

### 狀態

```html
<button class="bg-sky-600 hover:bg-sky-700 focus-visible:ring-2 disabled:opacity-50">
  送出
</button>
```

#### 依父層或兄弟元素

```html
<a class="group">
  <span class="group-hover:underline">標題</span>
</a>

<input class="peer" />
<p class="hidden peer-invalid:block">格式錯誤</p>
```

### 響應式斷點

手機優先：不加前綴代表所有寬度。

| 前綴 | 最小寬度 |
| --- | --- |
| <code>sm:</code> | 40rem（640px） |
| <code>md:</code> | 48rem（768px） |
| <code>lg:</code> | 64rem（1024px） |
| <code>xl:</code> | 80rem（1280px） |
| <code>2xl:</code> | 96rem（1536px） |

### 容器查詢

依父層寬度而不是螢幕寬度調整。

```html
<div class="@container">
  <div class="flex flex-col @md:flex-row">…</div>
</div>
```

### 深色模式

```html
<div class="bg-white text-black dark:bg-black dark:text-white"></div>
```

改用 class 切換時：

```css
@custom-variant dark (&:where(.dark, .dark *));
```

## v4 設定

### @theme

設定寫在 CSS 裡，不再需要 <code>tailwind.config.js</code>。

```css
@import "tailwindcss";

@theme {
  --color-brand: oklch(0.65 0.19 250);
  --font-display: "Inter", sans-serif;
  --breakpoint-3xl: 120rem;
}
```

會自動產生 <code>bg-brand</code>、<code>font-display</code>、<code>3xl:</code>。

### @utility

```css
@utility content-auto {
  content-visibility: auto;
}
```

### 升級時改名的類別

<table header-row="true">
<colgroup>
<col />
<col color="green_bg" />
</colgroup>
<tr>
<td>
v3
</td>
<td>
v4
</td>
</tr>
<tr>
<td>
<code>shadow-sm</code>
</td>
<td>
<code>shadow-xs</code>
</td>
</tr>
<tr>
<td>
<code>rounded-sm</code>
</td>
<td>
<code>rounded-xs</code>
</td>
</tr>
<tr>
<td>
<code>outline-none</code>
</td>
<td>
<code>outline-hidden</code>
</td>
</tr>
<tr>
<td>
<code>ring</code>
</td>
<td>
<code>ring-3</code>
</td>
</tr>
</table>

---

完整清單請看 [官方升級指南](https://tailwindcss.com/docs/upgrade-guide)。
