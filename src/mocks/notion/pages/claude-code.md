## 啟動

### 終端機指令

| 指令 | 作用 |
| --- | --- |
| <code>claude</code> | 開啟互動模式 |
| <code>claude "修好建置錯誤"</code> | 帶著第一個任務開始 |
| <code>claude -p "解釋這個函式"</code> | 執行一次就結束 |
| <code>claude -c</code> | 接續這個資料夾最近的對話 |
| <code>claude -r</code> | 挑選之前的對話繼續 |

### 權限模式

```bash
claude --permission-mode manual       # 每個動作都先詢問
claude --permission-mode acceptEdits  # 自動接受檔案修改
```

## 互動模式

### 快捷鍵

| 快捷鍵 | 作用 |
| --- | --- |
| <code>Shift</code> <code>Tab</code> | 切換權限模式 |
| <code>Ctrl</code> <code>R</code> | 搜尋歷史指令 |
| <code>Ctrl</code> <code>C</code> | 取消輸入或中斷 |
| <code>Esc</code> <code>Esc</code> | 回到先前的狀態 |

### 輸入前綴

| 前綴 | 作用 |
| --- | --- |
| <code>/</code> | 指令與 skill |
| <code>@</code> | 提到檔案 |
| <code>!</code> | 直接執行 shell 指令 |
| <code>?</code> | 顯示快捷鍵說明 |

### 常用指令

| 指令 | 作用 |
| --- | --- |
| <code>/init</code> | 產生 CLAUDE.md |
| <code>/clear</code> | 清空對話重新開始 |
| <code>/compact</code> | 壓縮對話，保留重點 |
| <code>/permissions</code> | 管理權限規則 |
| <code>/mcp</code> | 管理 MCP 伺服器 |

<callout icon="💡" color="blue_bg">
換新任務用 <code>/clear</code>；同一個任務但對話太長，用 <code>/compact</code>。
</callout>
