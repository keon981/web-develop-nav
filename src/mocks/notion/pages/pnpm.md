## 日常指令

### 安裝與移除

| 指令 | 作用 |
| --- | --- |
| <code>pnpm install</code> | 安裝所有相依套件 |
| <code>pnpm add react</code> | 加入 dependencies |
| <code>pnpm add -D vitest</code> | 加入 devDependencies |
| <code>pnpm add -g serve</code> | 全域安裝 |
| <code>pnpm remove react</code> | 移除套件 |

### 更新

| 指令 | 作用 |
| --- | --- |
| <code>pnpm outdated</code> | 列出可更新的套件 |
| <code>pnpm update</code> | 依版本範圍更新 |
| <code>pnpm update --latest</code> | 忽略範圍，更新到最新版 |
| <code>pnpm update -i</code> | 互動式挑選 |

### 執行

| 指令 | 作用 |
| --- | --- |
| <code>pnpm dev</code> | 執行 package.json 的 dev |
| <code>pnpm -r --parallel run dev</code> | 同時執行所有專案的 dev |
| <code>pnpm exec tsc</code> | 執行已安裝的指令 |
| <code>pnpm dlx create-vite</code> | 暫時下載後執行 |

### 與 npm 對照

| npm | pnpm |
| --- | --- |
| <code>npm install</code> | <code>pnpm install</code> |
| <code>npm install axios</code> | <code>pnpm add axios</code> |
| <code>npm uninstall axios</code> | <code>pnpm remove axios</code> |
| <code>npx cowsay</code> | <code>pnpm dlx cowsay</code> |
| <code>npm ci</code> | <code>pnpm install --frozen-lockfile</code> |

## Workspace

### 建立 monorepo

在根目錄新增 <code>pnpm-workspace.yaml</code>：

```yaml
packages:
  - "apps/*"
  - "packages/*"
```

引用同一個 repo 內的套件：

```json
{
  "dependencies": {
    "@acme/ui": "workspace:*"
  }
}
```

### 篩選專案

```bash
pnpm --filter web dev          # 只跑 web
pnpm --filter "./apps/*" build # apps 底下全部
pnpm --filter web... build     # web 與它的相依專案
pnpm -r test                   # 所有專案
```

### Catalog

讓所有專案共用同一個版本號。

```yaml
catalog:
  react: ^19.0.0
  typescript: ^6.0.0
```

```json
{
  "dependencies": {
    "react": "catalog:"
  }
}
```

## 維護

### 查詢相依關係

```bash
pnpm why react        # 為什麼會裝到它
pnpm list --depth 0   # 直接相依
pnpm audit            # 安全性檢查
```

### 清理

```bash
pnpm store path       # 共用儲存區位置
pnpm store prune      # 刪除沒人用的套件
pnpm dedupe           # 合併重複版本
```

### 安裝腳本

<callout icon="🔒" color="purple_bg">
pnpm 預設不執行相依套件的安裝腳本，需要逐一允許。
</callout>

```bash
pnpm approve-builds
```

結果會寫進 <code>pnpm-workspace.yaml</code>：

```yaml
allowBuilds:
  esbuild: true
  core-js: false
```

### 為什麼省空間

- 所有套件存在同一個儲存區
  - 專案內使用硬連結，不重複佔用磁碟
  - 同一套件的不同版本只存有差異的檔案
- <code>node_modules</code> 只放直接相依的套件
  - 沒宣告的套件無法誤用
