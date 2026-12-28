## CLI

### 常用指令

```bash
pnpm dlx shadcn@latest init
pnpm dlx shadcn@latest add button dialog
pnpm dlx shadcn@latest migrate icons
```

### components.json

| 欄位 | 作用 |
| --- | --- |
| <code>style</code> | 元件風格 |
| <code>iconLibrary</code> | 圖示庫，影響之後新增的元件 |
| <code>tailwind.css</code> | 全域 CSS 的位置 |
| <code>aliases</code> | 匯入路徑 |

## 用法

### 換掉渲染的元素

Base UI 版本使用 <code>render</code>。

```ts
<Item render={<a href="/docs" />}>
  <ItemContent>
    <ItemTitle>文件</ItemTitle>
  </ItemContent>
</Item>
```

### 主題變數

```css
:root {
  --primary: oklch(0.52 0.105 223.128);
  --radius: 0.625rem;
}

.dark {
  --primary: oklch(0.45 0.085 224.283);
}
```

<callout icon="💡" color="green_bg">
元件會複製到專案裡，可以直接修改原始碼，不必覆寫樣式。
</callout>
