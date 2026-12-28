## 入門

### 元件

元件是回傳 JSX 的函式，名稱必須以大寫開頭。

```javascript
function Welcome({ name }) {
  return <h1>哈囉，{name}</h1>
}

export default function App() {
  return <Welcome name="小安" />
}
```

### 條件渲染

用 <code>&&</code> 或三元運算子決定要顯示什麼。

```javascript
{isOpen && <Menu />}

{user ? <Profile user={user} /> : <Login />}
```

<callout icon="⚠️" color="red_bg">
<code>count && <List /></code> 在 <code>count</code> 為 0 時會印出 0，請改用 <code>count > 0 &&</code>。
</callout>

### 清單與 key

```javascript
<ul>
  {todos.map((todo) => (
    <li key={todo.id}>{todo.title}</li>
  ))}
</ul>
```

- <code>key</code> 在兄弟節點之間必須唯一
- 會重新排序的清單，不要用陣列索引當 key

### Fragment

不想多包一層 <code><div></code> 時使用。

```javascript
<>
  <Title />
  <Content />
</>
```

需要 <code>key</code> 時改寫成 <code><Fragment key={id}></code>。

## Hooks

### useState

在元件中保存會變動的值，更新後重新渲染。

```javascript
const [count, setCount] = useState(0)

setCount(5)
setCount((prev) => prev + 1)
```

<callout icon="💡" color="yellow_bg">
依賴前一個值時，用函式形式更新。
</callout>

### useEffect

與 React 以外的系統同步，例如訂閱、計時器、瀏覽器 API。

```javascript
useEffect(() => {
  const id = setInterval(tick, 1000)
  return () => clearInterval(id)
}, [])
```

| 依賴陣列 | 執行時機 |
| --- | --- |
| 不寫 | 每次渲染後 |
| <code>[]</code> | 只在掛載時 |
| <code>[id]</code> | 掛載時，以及 <code>id</code> 改變後 |

### useRef

保存不影響畫面的值，或取得 DOM 節點。

```javascript
const inputRef = useRef(null)

const focus = () => inputRef.current.focus()

return <input ref={inputRef} />
```

### useContext

```javascript
const ThemeContext = createContext("light")

function App() {
  return (
    <ThemeContext value="dark">
      <Toolbar />
    </ThemeContext>
  )
}

const theme = useContext(ThemeContext)
```

React 19 起可以直接用 <code><ThemeContext></code> 當 Provider。

### useMemo 與 useCallback

```javascript
const sorted = useMemo(() => sortItems(items), [items])

const handleSave = useCallback(() => save(id), [id])
```

<callout icon="💡" color="blue_bg">
啟用 [React Compiler](https://react.dev/learn/react-compiler) 後，多數情況不必再手動寫這兩個。
</callout>

### 自訂 Hook

把可重複使用的邏輯抽成以 <code>use</code> 開頭的函式。

```javascript
function useOnline() {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  )
}
```

## React 19

### use

在渲染時讀取 Promise 或 Context，可以放在條件式裡。

```javascript
function Comments({ commentsPromise }) {
  const comments = use(commentsPromise)
  return comments.map((c) => <p key={c.id}>{c.text}</p>)
}

<Suspense fallback={<Loading />}>
  <Comments commentsPromise={promise} />
</Suspense>
```

### useActionState

管理表單送出的結果與等待狀態。

```javascript
const [error, submit, isPending] = useActionState(
  async (prev, formData) => {
    const result = await updateName(formData.get("name"))
    return result.error ?? null
  },
  null
)

<form action={submit}>
  <input name="name" />
  <button disabled={isPending}>儲存</button>
</form>
```

### useOptimistic

請求完成前，先顯示預期的結果。

```javascript
const [optimisticLikes, addLike] = useOptimistic(
  likes,
  (current, amount) => current + amount
)
```

### ref 是一般 prop

函式元件不再需要 <code>forwardRef</code>。

```javascript
function Input({ ref, ...props }) {
  return <input ref={ref} {...props} />
}
```

## 規則

### Hooks 規則

1. 只在元件或自訂 Hook 的最上層呼叫
2. 不要放進迴圈、條件式或巢狀函式
3. 渲染過程保持純粹，不要修改外部變數

> 例外只有 <code>use</code>，它可以寫在條件式與迴圈中。

### 事件處理

```javascript
<button onClick={handleClick}>儲存</button>
<button onClick={() => remove(id)}>刪除</button>
```

| 寫法 | 結果 |
| --- | --- |
| <code>onClick={fn}</code> | 點擊時執行 |
| <code>onClick={fn()}</code> | 渲染時就執行，通常是錯的 |
