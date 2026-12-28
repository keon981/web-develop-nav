## 查詢

### 基本查詢

```sql
SELECT name, email
FROM users
WHERE active = true
ORDER BY created_at DESC
LIMIT 10 OFFSET 20;
```

### JOIN

| 類型 | 結果 |
| --- | --- |
| <code>INNER JOIN</code> | 兩邊都符合 |
| <code>LEFT JOIN</code> | 左邊全部，右邊沒有時補 NULL |
| <code>FULL JOIN</code> | 兩邊全部 |

### 彙總

```sql
SELECT user_id, count(*) AS total
FROM orders
GROUP BY user_id
HAVING count(*) > 5;
```

## 寫入

### 新增或更新

```sql
INSERT INTO settings (key, value)
VALUES ('theme', 'dark')
ON CONFLICT (key)
DO UPDATE SET value = EXCLUDED.value
RETURNING *;
```

### JSONB

| 運算子 | 作用 |
| --- | --- |
| <code>-></code> | 取出 JSON |
| <code>->></code> | 取出文字 |
| <code>@></code> | 是否包含 |

```sql
SELECT data->>'name' FROM events
WHERE data @> '{"type": "click"}';
```

## psql

### 指令

| 指令 | 作用 |
| --- | --- |
| <code>\l</code> | 列出資料庫 |
| <code>\dt</code> | 列出資料表 |
| <code>\d users</code> | 查看資料表結構 |
| <code>\x</code> | 切換直式顯示 |
| <code>\q</code> | 離開 |
